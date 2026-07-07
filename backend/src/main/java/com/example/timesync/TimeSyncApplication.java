package com.example.timesync;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 时间同步小程序后端服务启动类
 */
@SpringBootApplication
@MapperScan("com.example.timesync.mapper")
public class TimeSyncApplication {

    public static void main(String[] args) {
        SpringApplication.run(TimeSyncApplication.class, args);
    }
}