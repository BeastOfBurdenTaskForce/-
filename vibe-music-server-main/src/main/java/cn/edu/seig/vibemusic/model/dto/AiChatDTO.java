package cn.edu.seig.vibemusic.model.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AiChatDTO {

    @NotBlank(message = "消息不能为空")
    private String message;
}
