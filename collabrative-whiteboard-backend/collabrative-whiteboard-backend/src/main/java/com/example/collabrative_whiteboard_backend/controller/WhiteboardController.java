package com.example.collabrative_whiteboard_backend.controller;

import com.example.collabrative_whiteboard_backend.model.Comment;
import com.example.collabrative_whiteboard_backend.model.Reaction;
import com.example.collabrative_whiteboard_backend.model.Stroke;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class WhiteboardController {

    @MessageMapping("/draw")
    @SendTo("/topic/drawings")
    public Stroke broadcastStroke(Stroke stroke) {
        return stroke;
    }

    @MessageMapping("/comment")
    @SendTo("/topic/comments")
    public Comment broadcastComment(Comment comment)
    {
        return comment;
    }

    @MessageMapping("/reaction")
    @SendTo("/topic/reactions")
    public Reaction broadcastReaction(Reaction reaction)
    {
        return reaction;
    }

    @MessageMapping("/erase")
    @SendTo("/topic/erase")
    public String broadcastErase(String message)
    {
        return "ERASE";
    }

}