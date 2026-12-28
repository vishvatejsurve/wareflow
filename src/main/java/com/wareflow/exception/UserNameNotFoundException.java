package com.wareflow.exception;

public class UserNameNotFoundException extends RuntimeException{

   public UserNameNotFoundException(String message)
    {
        super(message);
    }
}
