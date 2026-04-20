package cn.edu.seig.vibemusic.service;

import org.springframework.web.multipart.MultipartFile;

public interface LocalFileService {
    /**
     * 上传文件到本地
     * @param file   要上传的文件
     * @param folder 存储文件的目录
     * @return 文件访问 URL
     */
    String uploadFile(MultipartFile file, String folder);

    /**
     * 上传字节数组到本地
     *
     * @param fileBytes        文件字节
     * @param originalFilename 原始文件名
     * @param folder           存储文件的目录
     * @return 文件访问 URL
     */
    String uploadFile(byte[] fileBytes, String originalFilename, String folder);

    /**
     * 删除本地文件
     * @param fileUrl 文件 URL
     */
    void deleteFile(String fileUrl);

    boolean isLocalUploadUrl(String fileUrl);
}
