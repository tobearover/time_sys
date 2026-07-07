package com.example.timesync.service;

import com.alibaba.fastjson.JSONObject;
import com.example.timesync.config.WeChatConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 * 微信小程序服务
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WeChatService {

    private final WeChatConfig weChatConfig;
    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * 通过code获取openid和session_key
     */
    public JSONObject getSessionKey(String code) {
        String url = String.format(
            "https://api.weixin.qq.com/sns/jscode2session?" +
            "appid=%s&secret=%s&js_code=%s&grant_type=authorization_code",
            weChatConfig.getAppId(),
            weChatConfig.getSecret(),
            code
        );
        
        try {
            String response = restTemplate.getForObject(url, String.class);
            JSONObject result = JSONObject.parseObject(response);
            
            if (result.containsKey("errcode")) {
                log.error("微信登录失败: {}", result.getString("errmsg"));
                throw new RuntimeException("微信登录失败: " + result.getString("errmsg"));
            }
            
            return result;
        } catch (Exception e) {
            log.error("微信API调用失败", e);
            throw new RuntimeException("微信API调用失败");
        }
    }
}