/**
 * utils/api.js — 统一接口层（v2）
 */

let _mock = null;
function getMock() {
  if (!_mock) _mock = require("./mock");
  return _mock;
}

const USE_MOCK = false;
const USE_LOCAL_BACKEND = true;
const CLOUD_ENV = "cloud1-d5gl1akit203e0eac";
const BASE_URL = "http://localhost:8081/api";

let _cloudReady = false;

function waitForCloud(timeout = 15000) {
  if (_cloudReady) return Promise.resolve();
  return new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      if (_cloudReady || Date.now() - start > timeout) {
        resolve();
        return;
      }
      setTimeout(check, 200);
    };
    check();
  });
}

function markCloudReady() {
  _cloudReady = true;
}

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getToken() {
  const app = getApp();
  return app && app.globalData.token ? app.globalData.token : null;
}

async function callBackend(url, method = "GET", data = {}, token = null) {
  const header = {
    "content-type": "application/json",
  };
  const useToken = token || getToken();
  if (useToken) {
    header["Authorization"] = `Bearer ${useToken}`;
  }

  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BASE_URL}${url}`,
      method: method,
      data: method === "GET" ? data : JSON.stringify(data),
      header: header,
      success: (res) => {
        if (res.statusCode === 200) {
          const result = res.data;
          const converted = {
            code: result.success ? 0 : -1,
            message: result.message || "",
            data: result.data || null,
          };
          resolve(converted);
        } else {
          reject(
            new Error(
              `HTTP ${res.statusCode}: ${res.data?.message || "请求失败"}`,
            ),
          );
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || "网络错误"));
      },
    });
  });
}

async function callCloud(name, data = {}, retryCount = 0) {
  if (USE_LOCAL_BACKEND) {
    const apiMap = {
      login: { method: "POST", url: "/login" },
      getTimeline: {
        method: "GET",
        url: (d) => `/tasks/timeline/${d.group_id}?date=${d.date}`,
      },
      addTask: { method: "POST", url: "/tasks" },
      updateTask: { method: "PUT", url: (d) => `/tasks/${d.task_id}` },
      deleteTask: { method: "DELETE", url: (d) => `/tasks/${d.task_id}` },
      getDayTasks: {
        method: "GET",
        url: (d) => `/tasks/group/${d.group_id}?date=${d.date}`,
      },
      getMonthTasks: {
        method: "GET",
        url: (d) =>
          `/tasks/group/${d.group_id}?date=${d.year}-${String(d.month).padStart(2, "0")}-01`,
      },
      getTask: { method: "GET", url: (d) => `/tasks/${d.task_id}` },
      getMyGroups: { method: "GET", url: "/groups" },
      joinGroupById: { method: "POST", url: "/groups/join" },
      createGroup: { method: "POST", url: "/groups" },
      updateProfile: { method: "PUT", url: "/user/info" },
    };

    const api = apiMap[name];
    if (!api) {
      console.warn(`[callCloud] 未配置的接口: ${name}`);
      return { code: 500, message: `未配置的接口: ${name}` };
    }

    let url = typeof api.url === "function" ? api.url(data) : api.url;
    const sendData = api.method === "GET" ? {} : data;
    return callBackend(url, api.method, sendData);
  }

  await waitForCloud();

  try {
    const res = await wx.cloud.callFunction({ name, data });
    return res.result || { code: 500, message: "云函数无返回" };
  } catch (err) {
    const msg = err.message || "未知错误";
    console.error(`[cloud:${name}] 第${retryCount + 1}次调用失败:`, msg);

    if (
      retryCount < 2 &&
      (msg.indexOf("timeout") !== -1 ||
        msg.indexOf("network") !== -1 ||
        msg.indexOf("ERR_") !== -1)
    ) {
      const delay = (retryCount + 1) * 2000;
      console.log(`[cloud:${name}] ${delay / 1000}s 后重试...`);
      await new Promise((r) => setTimeout(r, delay));
      return callCloud(name, data, retryCount + 1);
    }

    return { code: 500, message: msg };
  }
}

function toPromise(fn) {
  try {
    const r = fn();
    return Promise.resolve(r);
  } catch (e) {
    return Promise.reject(e);
  }
}

function getTimeline(groupId, date, myOpenid) {
  if (USE_MOCK) {
    return toPromise(() => getMock().getMockTimeline(groupId, date, myOpenid));
  }
  return callCloud("getTimeline", { group_id: groupId, date }).then(
    (result) => {
      if (result.code !== 0) {
        console.warn("[getTimeline]", result.message);
        return {
          myTasks: [],
          partnerTasks: [],
          hasPartner: false,
          myName: "",
          partnerName: "",
          myTimezone: "",
          partnerTimezone: "",
        };
      }
      const d = result.data || {};
      const tasks = d.tasks || [];
      const myTasks = tasks.map((t) => ({
        _id: t.id || t._id,
        title: t.title,
        icon: t.icon || "📌",
        category: t.category || "other",
        color: t.color || "",
        is_done: t.isDone || t.is_done || false,
        start_time: t.startTime || t.start_time,
        end_time: t.endTime || t.end_time,
        note: t.note || "",
      }));
      return {
        myTasks,
        partnerTasks: [],
        hasPartner: false,
        myName: "",
        partnerName: "",
        myTimezone: "",
        partnerTimezone: "",
      };
    },
  );
}

function addTask(groupId, date, taskData, myOpenid) {
  if (USE_MOCK) {
    return toPromise(() =>
      getMock().addMockTask(groupId, date, taskData, myOpenid),
    );
  }
  return callCloud("addTask", {
    groupId: groupId,
    date: date,
    title: taskData.title,
    startTime: taskData.start_time,
    endTime: taskData.end_time,
    category: taskData.category || "other",
    color: taskData.color || "",
    note: taskData.note || "",
    isVisible: taskData.is_visible !== false,
    icon: taskData.icon || "📌",
    subtasks: JSON.stringify(taskData.subtasks || []),
  }).then((r) => {
    if (r.code === 0)
      return {
        success: true,
        taskId: r.data && (r.data.id || r.data.task_id),
        groupId,
      };
    return { success: false, error: r.message };
  });
}

function updateTask(groupId, date, taskId, updates) {
  if (USE_MOCK) {
    return toPromise(() =>
      getMock().updateMockTask(groupId, date, taskId, updates),
    );
  }
  return callCloud("updateTask", {
    task_id: taskId,
    title: updates.title,
    startTime: updates.start_time,
    endTime: updates.end_time,
    category: updates.category,
    color: updates.color,
    note: updates.note,
    isVisible: updates.is_visible,
    isJoint: updates.is_joint,
    subtasks: JSON.stringify(updates.subtasks || []),
  }).then((r) => ({ success: r.code === 0, error: r.message }));
}

function deleteTask(groupId, date, taskId) {
  if (USE_MOCK) {
    return toPromise(() => getMock().deleteMockTask(groupId, date, taskId));
  }
  return callCloud("deleteTask", { task_id: taskId }).then((r) => ({
    success: r.code === 0,
    error: r.message,
  }));
}

function completeTask(taskId, isDone) {
  if (USE_MOCK) {
    return toPromise(() =>
      getMock().updateMockTask(null, null, taskId, { is_done: isDone }),
    );
  }
  return callCloud("updateTask", { task_id: taskId, isDone: isDone }).then(
    (r) => ({ success: r.code === 0, error: r.message }),
  );
}

function login(username, password) {
  if (USE_MOCK) {
    return toPromise(() => getMock().mockLogin(username, password));
  }
  return Promise.resolve({
    success: false,
    error: "云开发模式不需要账号密码登录",
  });
}

function register(username, password, nickname) {
  if (USE_MOCK) {
    return toPromise(() =>
      getMock().mockRegister(username, password, nickname),
    );
  }
  return callCloud("updateProfile", { nickname }).then((r) => {
    if (r.code === 0) {
      const app = getApp();
      if (app && app.globalData.openid) {
        return Promise.resolve({
          success: true,
          openid: app.globalData.openid,
        });
      }
      return Promise.resolve({ success: true });
    }
    return { success: false, error: r.message };
  });
}

function getGroupInfo(groupId) {
  if (USE_MOCK) {
    return toPromise(() => getMock().getGroupInfo(groupId));
  }
  return callCloud("getMyGroups").then((r) => {
    if (r.code !== 0) return null;
    const g = (r.data || []).find((x) => (x.id || x._id) === groupId);
    if (!g) return null;
    return {
      _id: g.id || g._id,
      members: JSON.parse(g.members || "[]"),
      memberCount: g.memberCount || g.member_count || 0,
      inviterName: g.name || "",
      inviterTimezone: "",
    };
  });
}

function joinGroup(groupId, openid) {
  if (USE_MOCK) {
    return toPromise(() => getMock().joinMockGroup(groupId, openid));
  }
  return callCloud("joinGroupById", { group_id: groupId }).then((r) => {
    if (r.code === 0)
      return {
        success: true,
        groupId: r.data && (r.data.id || r.data.group_id),
      };
    return { success: false, error: r.message };
  });
}

function getDayTasks(groupId, date, myOpenid) {
  if (USE_MOCK) {
    return toPromise(() => {
      const raw =
        (getMock().MOCK_TASKS[groupId] &&
          getMock().MOCK_TASKS[groupId][date]) ||
        [];
      return raw;
    });
  }
  return callCloud("getDayTasks", { group_id: groupId, date }).then((r) => {
    if (r.code !== 0) return [];
    return (r.data || []).map((t) => ({
      _id: t.id || t._id,
      user_id: t.userId || t.user_id,
      title: t.title,
      icon: t.icon || "📌",
      category: t.category || "other",
      color: t.color || "",
      is_done: t.isDone || t.is_done || false,
      start_time: t.startTime || t.start_time,
      end_time: t.endTime || t.end_time,
      note: t.note || "",
      subtasks: t.subtasks ? JSON.parse(t.subtasks) : [],
      is_joint: t.isJoint || t.is_joint || false,
      is_visible: t.isVisible !== false,
    }));
  });
}

function getMonthTasks(groupId, year, month, myOpenid) {
  if (USE_MOCK) {
    return toPromise(() => getMock().MOCK_TASKS[groupId] || {});
  }
  return callCloud("getMonthTasks", { group_id: groupId, year, month }).then(
    (r) => {
      if (r.code !== 0) return {};
      const map = {};
      (r.data || []).forEach((t) => {
        const d = t.date || "";
        if (!map[d]) map[d] = [];
        map[d].push({
          _id: t.id || t._id,
          title: t.title,
          user_id: t.userId || t.user_id,
        });
      });
      return map;
    },
  );
}

function getTask(taskId) {
  if (USE_MOCK) {
    return toPromise(() => {
      const all = [];
      Object.values(getMock().MOCK_TASKS).forEach((dayObj) => {
        if (dayObj && typeof dayObj === "object")
          Object.values(dayObj).forEach((arr) => {
            if (Array.isArray(arr)) all.push(...arr);
          });
      });
      return all.find((t) => t._id === taskId) || null;
    });
  }
  return callCloud("getTask", { task_id: taskId }).then((r) => {
    if (r.code !== 0) return null;
    return r.data || null;
  });
}

function getMyGroups(myOpenid) {
  if (USE_MOCK) {
    return toPromise(() => {
      return getMock()
        .MOCK_GROUPS.filter((g) => g.members.indexOf(myOpenid) !== -1)
        .map((g) => {
          const pid = g.members.find((id) => id !== myOpenid);
          const p = getMock().MOCK_USERS[pid] || {};
          return {
            _id: g._id,
            name: p.nickname ? `和 ${p.nickname} 的圈子` : "我的圈子",
            icon: "📌",
            color: "#E8F0FE",
            memberCount: g.members.length,
            syncHourCount: 0,
          };
        });
    });
  }
  return callCloud("getMyGroups").then((r) => {
    if (r.code !== 0) return [];
    return (r.data || []).map((g) => ({
      _id: g.id || g._id,
      name: g.name || "我的圈子",
      icon: "📌",
      color: "#E8F0FE",
      memberCount: g.memberCount || g.member_count || 0,
      syncHourCount: 0,
    }));
  });
}

function updateProfile(params) {
  if (USE_MOCK) {
    return Promise.resolve({ success: true });
  }
  const data = {};
  if (params.nickname !== undefined) data.nickname = params.nickname;
  if (params.timezone !== undefined) data.timezone = params.timezone;
  if (params.avatar_url !== undefined) data.avatar = params.avatar_url;
  return callCloud("updateProfile", data).then((r) => {
    if (r.code === 0) return { success: true };
    return { success: false, error: r.message };
  });
}

const TEMPLATE_KEY = "timesync_templates";

function getTemplates() {
  const list = wx.getStorageSync(TEMPLATE_KEY) || [];
  return Promise.resolve(list);
}

function saveTemplate(taskData) {
  const list = wx.getStorageSync(TEMPLATE_KEY) || [];
  const tpl = {
    _id: "tpl_" + Date.now(),
    title: taskData.title || "",
    category: taskData.category || "other",
    color: taskData.color || "",
    start_time: taskData.start_time || "08:00",
    end_time: taskData.end_time || "09:00",
    note: taskData.note || "",
    subtasks: (taskData.subtasks || []).map((s) => ({
      title: s.title,
      done: false,
    })),
    is_visible: taskData.is_visible !== false,
    created_at: new Date().toISOString(),
  };
  list.push(tpl);
  wx.setStorageSync(TEMPLATE_KEY, list);
  return Promise.resolve({ success: true, templateId: tpl._id });
}

function deleteTemplate(templateId) {
  let list = wx.getStorageSync(TEMPLATE_KEY) || [];
  list = list.filter((t) => t._id !== templateId);
  wx.setStorageSync(TEMPLATE_KEY, list);
  return Promise.resolve({ success: true });
}

module.exports = {
  getMockTimeline: getTimeline,
  addMockTask: addTask,
  updateMockTask: updateTask,
  deleteMockTask: deleteTask,
  get MOCK_TASKS() {
    return USE_MOCK ? getMock().MOCK_TASKS : {};
  },
  get MOCK_USERS() {
    return USE_MOCK ? getMock().MOCK_USERS : {};
  },
  get MOCK_GROUPS() {
    return USE_MOCK ? getMock().MOCK_GROUPS : {};
  },
  mockLogin: login,
  mockRegister: register,
  getGroupInfo,
  joinMockGroup: joinGroup,
  getTodayStr,
  markCloudReady,
  getDayTasks,
  getMonthTasks,
  getTask,
  getMyGroups,
  completeTask,
  getTemplates,
  saveTemplate,
  deleteTemplate,
  updateProfile,
};
