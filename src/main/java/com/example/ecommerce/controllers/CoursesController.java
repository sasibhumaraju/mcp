
package com.example.ecommerce.controllers;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import com.example.ecommerce.services.*;
import com.example.ecommerce.models.*;

@RestController
@RequestMapping("/courses")
public class CoursesController {

    private final CoursesService service;

    public CoursesController(CoursesService service) {
        this.service = service;
    }

    @GETMapping
    public ResponseEntity<?> handleGet() {
        return ResponseEntity.ok(service.handleGet());
    }

    @POSTMapping
    public ResponseEntity<?> handlePost() {
        return ResponseEntity.ok(service.handlePost());
    }
}
