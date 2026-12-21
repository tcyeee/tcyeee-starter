package com.example.app

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class BackendApplication

fun main(args: Array<String>) {
    // 开发环境可能为前端注入 SERVER_PORT，后端使用独立端口。
    System.setProperty("server.port", System.getenv("BACKEND_PORT") ?: "3001")
    runApplication<BackendApplication>(*args)
}
