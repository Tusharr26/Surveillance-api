package com.aneka.alerts.exception;

public class DuplicateAlertException extends RuntimeException {
    public DuplicateAlertException(String message) {
        super(message);
    }
}
