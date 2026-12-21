package com.example.app

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.web.server.LocalServerPort
import org.springframework.web.client.RestClient
import kotlin.test.assertEquals

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class PingControllerTests {
    @Test
    fun ping(@LocalServerPort port: Int, @Value("\${spring.application.name}") name: String) {
        val response = RestClient.create("http://localhost:$port")
            .get().uri("/api/ping").retrieve().body(Map::class.java)

        assertEquals(mapOf("message" to "pong", "project" to name), response)
    }
}
