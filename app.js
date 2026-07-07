// app.js — 小程序入口文件
// 云开发环境ID: cloud1-d5gl1akit203e0eac
// 设为 true 可跳过所有云开发调用，纯本地 mock 运行
const USE_MOCK = false;
const api = require("./utils/api");

App({
  // ==================== 登录缓存 ====================
  // 缓存 key
  CACHE_KEYS: {
    openid: "timesync_openid",
    userInfo: "timesync_userInfo",
    currentGroupId: "timesync_currentGroupId",
    currentGroup: "timesync_currentGroup",
    token: "timesync_token",
  },

  /**
   * 从 Storage 读取登录缓存并设置到 globalData（同步，毫秒级）
   * 用于首屏秒开
   */
  loadLoginCache() {
    try {
      const openid = wx.getStorageSync(this.CACHE_KEYS.openid);
      const userInfo = wx.getStorageSync(this.CACHE_KEYS.userInfo);
      const currentGroupId = wx.getStorageSync(this.CACHE_KEYS.currentGroupId);
      const currentGroup = wx.getStorageSync(this.CACHE_KEYS.currentGroup);
      const token = wx.getStorageSync(this.CACHE_KEYS.token);
      if (openid) {
        this.globalData.openid = openid;
        this.globalData.userInfo = userInfo || null;
        this.globalData.currentGroupId = currentGroupId || null;
        this.globalData.currentGroup = currentGroup || null;
        this.globalData.token = token || null;
        this.globalData.loginReady = true;
        console.log("[loginCache] 命中缓存，openid:", openid);
        return true;
      }
    } catch (e) {
      console.warn("[loginCache] 读取失败", e);
    }
    return false;
  },

  /**
   * 将登录数据写入 Storage 缓存
   */
  saveLoginCache() {
    try {
      const { openid, userInfo, currentGroupId, currentGroup, token } =
        this.globalData;
      if (openid) {
        wx.setStorageSync(this.CACHE_KEYS.openid, openid);
        wx.setStorageSync(this.CACHE_KEYS.userInfo, userInfo);
        wx.setStorageSync(this.CACHE_KEYS.currentGroupId, currentGroupId);
        wx.setStorageSync(this.CACHE_KEYS.currentGroup, currentGroup);
        wx.setStorageSync(this.CACHE_KEYS.token, token || "");
      }
    } catch (e) {
      console.warn("[saveLoginCache] 写入失败", e);
    }
  },

  /**
   * 清除登录缓存（退出登录时调用）
   */
  clearLoginCache() {
    try {
      wx.removeStorageSync(this.CACHE_KEYS.openid);
      wx.removeStorageSync(this.CACHE_KEYS.userInfo);
      wx.removeStorageSync(this.CACHE_KEYS.currentGroupId);
      wx.removeStorageSync(this.CACHE_KEYS.currentGroup);
    } catch (e) {}
  },

  // ==================== 登录主流程 ====================
  onLaunch() {
    if (USE_MOCK) {
      console.log("[时间同步] Mock 模式启动");
      this.globalData.openid = "mock_user_A";
      this.globalData.useMock = true;
      this.globalData.loginReady = true;
      return;
    }

    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库");
      this.globalData.openid = "mock_user_A";
      this.globalData.useMock = true;
      this.globalData.loginReady = true;
      return;
    }

    wx.cloud.init({
      env: "cloud1-d5gl1akit203e0eac",
      traceUser: true,
    });
    console.log("[时间同步] 云开发已初始化");
    api.markCloudReady();

    // 优先读缓存，首屏秒开，再后台刷新
    const cacheHit = this.loadLoginCache();
    this.globalData.loginPromise = this.cloudLogin();

    // 若缓存命中，直接通知页面可开始渲染，登录在后头静默更新
    if (cacheHit) {
      this._notifyLoginReady();
    }
  },

  /**
   * 云开发登录：自动获取 openid + 用户信息 + 圈子信息
   * 失败时自动重试（最多 3 次）
   */
  cloudLogin(retryCount = 0) {
    return api
      .getMyGroups("test_user")
      .then((res) => {
        if (res.code === 0 && res.data && res.data.length > 0) {
          this.globalData.openid = "test_user1";
          this.globalData.userInfo = { nickname: "测试用户", avatar: "" };
          this.globalData.token =
            "eyJhbGciOiJIUzI1NiJ9.eyJvcGVuaWQiOiJ0ZXN0X3VzZXIxIiwiaWF0IjoxNzgzNDEwMTk3LCJleHAiOjE4Njk4MTAxOTd9.mlAoFgFVXAbOiLU0ZzZ2VcvyW6pgcaXR5_CwTl7aEK0";
          this.globalData.currentGroupId = res.data[0]._id || res.data[0].id;
          this.globalData.currentGroup = res.data[0];
          this.saveLoginCache();
          console.log("[cloudLogin] openid:", "test_user1");
          console.log(
            "[loadMyGroups] groupId:",
            this.globalData.currentGroupId,
          );
          this.globalData.loginReady = true;
          this._notifyLoginReady();
          return res;
        }
        return api
          .callCloud("login", { code: "test", nickname: "测试用户" })
          .then((loginRes) => {
            if (loginRes.code === 0 && loginRes.data) {
              this.globalData.openid = loginRes.data.openid || "test_user1";
              this.globalData.userInfo = loginRes.data.user || {
                nickname: "测试用户",
              };
              this.globalData.token = loginRes.data.token || "";
              this.saveLoginCache();
              console.log("[cloudLogin] openid:", this.globalData.openid);
              return this.loadMyGroups();
            }
            console.warn("[cloudLogin] 返回异常:", loginRes.message);
            return this._retryCloudLogin(
              retryCount,
              "返回异常: " + loginRes.message,
            );
          })
          .catch((err) => {
            console.error(
              "[cloudLogin] 第" + (retryCount + 1) + "次失败:",
              err.message || err,
            );
            return this._retryCloudLogin(retryCount, err.message || "未知错误");
          });
      })
      .catch((err) => {
        console.error(
          "[cloudLogin] 第" + (retryCount + 1) + "次失败:",
          err.message || err,
        );
        return this._retryCloudLogin(retryCount, err.message || "未知错误");
      });
  },

  /**
   * 云登录重试逻辑
   */
  _retryCloudLogin(retryCount, reason) {
    if (retryCount >= 2) {
      console.error("[cloudLogin] 已重试3次，仍然失败:", reason);
      this.globalData.openid = "";
      this.globalData.loginReady = true;
      this._notifyLoginReady();
      return null;
    }
    const delay = (retryCount + 1) * 1000; // 1s, 2s 递增（原 2s/4s）
    console.log("[cloudLogin] 将在 " + delay / 1000 + "s 后重试...");
    return new Promise((resolve) => {
      setTimeout(() => {
        this.cloudLogin(retryCount + 1).then(resolve);
      }, delay);
    });
  },

  /**
   * 登录完成回调机制：页面 onShow 不阻塞，登录完成后通知页面刷新
   */
  _loginReadyCallbacks: [],

  /**
   * 注册登录完成回调（页面调用）
   * 如果已登录完成，立即执行回调
   */
  registerOnLoginReady(callback) {
    if (this.globalData.loginReady) {
      callback();
      return;
    }
    this._loginReadyCallbacks.push(callback);
  },

  /**
   * 通知所有等待登录完成的页面
   */
  _notifyLoginReady() {
    const cbs = this._loginReadyCallbacks.splice(0);
    cbs.forEach((cb) => {
      try {
        cb();
      } catch (e) {
        console.error("[loginReady callback]", e);
      }
    });
  },

  /**
   * 加载用户所在圈子，设置 currentGroupId
   */
  loadMyGroups(retryCount = 0) {
    return wx.cloud
      .callFunction({ name: "getMyGroups" })
      .then((res) => {
        const result = res.result || {};
        if (result.code === 0 && result.data && result.data.length > 0) {
          const group = result.data[0];
          this.globalData.currentGroupId = group._id;
          this.globalData.currentGroup = group;
          this.saveLoginCache(); // 写入缓存
          console.log("[loadMyGroups] groupId:", group._id);
        } else {
          console.log("[loadMyGroups] 用户暂无圈子");
          this.globalData.currentGroupId = null;
          this.globalData.currentGroup = null;
        }
        // 无论成功失败，都标记登录完成 + 通知页面
        this.globalData.loginReady = true;
        this._notifyLoginReady();
      })
      .catch((err) => {
        if (retryCount < 2) {
          const delay = (retryCount + 1) * 1000;
          console.log("[loadMyGroups] 失败，" + delay / 1000 + "s 后重试...");
          return new Promise((resolve) => {
            setTimeout(() => {
              this.loadMyGroups(retryCount + 1).then(resolve);
            }, delay);
          });
        }
        console.error("[loadMyGroups] 重试失败:", err.message || err);
        this.globalData.currentGroupId = null;
        this.globalData.currentGroup = null;
        this.globalData.loginReady = true;
        this._notifyLoginReady();
      });
  },

  globalData: {
    userInfo: null,
    openid: null,
    token: null,
    currentGroupId: null,
    currentGroup: null,
    useMock: USE_MOCK,
    pendingInvite: null,
    loginReady: false,
    loginPromise: null,
  },
});
