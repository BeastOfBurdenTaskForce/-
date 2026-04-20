package cn.edu.seig.vibemusic.service;

import org.springframework.web.multipart.MultipartFile;

public interface MinioService {
    /**
     * 上传文件到 MinIO
     * @param file   要上传的文件
     * @param folder 存储文件的目录
     * @return 文件访问 URL
     */
    String uploadFile(MultipartFile file, String folder);

    /**
     * 上传字节数组到 MinIO
     * @param fileBytes 文件字节
     * @param originalFilename 原始文件名
     * @param folder 存储目录
     * @param contentType 文件内容类型
     * @return 文件访问 URL
     */
    String uploadFile(byte[] fileBytes, String originalFilename, String folder, String contentType);

    /**
     * 删除 MinIO 文件
     * @param fileUrl 文件 URL
     */
    void deleteFile(String fileUrl);

    /**
     * 判断 URL 是否由当前 MinIO bucket 管理
     * @param fileUrl 文件 URL
     * @return 是否属于当前 MinIO bucket
     */
    boolean isMinioUrl(String fileUrl);

}
