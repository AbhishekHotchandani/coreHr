package com.example.coreHrBackend.Exceptions;

public class UserAlreadyExistException extends RuntimeException {
    public UserAlreadyExistException() {
        super("Email already registered");
    }

    public UserAlreadyExistException(String message) {
        super(message);
    }
}
