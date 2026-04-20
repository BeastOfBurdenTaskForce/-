package cn.edu.seig.vibemusic.model.vo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiChatVO {

    private String reply;

    private List<String> suggestions;
}
