package com.example.app

import org.springframework.beans.factory.annotation.Value
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

@RestController
class PingController(@Value("\${spring.application.name}") private val name: String) {
    @GetMapping("/api/ping")
    fun ping() = mapOf("message" to "pong", "project" to name)
}
