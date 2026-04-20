package cn.edu.seig.vibemusic.service.impl;

import cn.edu.seig.vibemusic.constant.MessageConstant;
import cn.edu.seig.vibemusic.service.MinioService;
import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import io.minio.SetBucketPolicyArgs;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.UUID;

@Service
@ConditionalOnProperty(prefix = "minio", name = "enabled", havingValue = "true")
public class MinioServiceImpl implements MinioService {

    private final MinioClient minioClient;

    @Value("${minio.bucket}")
    private String bucketName;

    @Value("${minio.endpoint}")
    private String endpoint;

    private volatile boolean bucketInitialized;

    public MinioServiceImpl(MinioClient minioClient) {
        this.minioClient = minioClient;
    }

    @Override
    public String uploadFile(MultipartFile file, String folder) {
        try {
            return uploadFile(file.getBytes(), file.getOriginalFilename(), folder, file.getContentType());
        } catch (IOException e) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED + ": " + e.getMessage());
        }
    }

    @Override
    public String uploadFile(byte[] fileBytes, String originalFilename, String folder, String contentType) {
        if (fileBytes == null || fileBytes.length == 0) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED);
        }

        try (InputStream inputStream = new ByteArrayInputStream(fileBytes)) {
            ensureBucketReady();
            String objectName = buildObjectName(folder, originalFilename);
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucketName)
                            .object(objectName)
                            .stream(inputStream, fileBytes.length, -1)
                            .contentType(resolveContentType(contentType, objectName))
                            .build()
            );
            return buildObjectUrl(objectName);
        } catch (Exception e) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED + ": " + e.getMessage());
        }
    }

    @Override
    public void deleteFile(String fileUrl) {
        if (!isMinioUrl(fileUrl)) {
            return;
        }

        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucketName)
                            .object(fileUrl.substring(buildBucketBaseUrl().length()))
                            .build()
            );
        } catch (Exception e) {
            throw new RuntimeException("File delete failed: " + e.getMessage());
        }
    }

    @Override
    public boolean isMinioUrl(String fileUrl) {
        return fileUrl != null && fileUrl.startsWith(buildBucketBaseUrl());
    }

    private void ensureBucketReady() throws Exception {
        if (bucketInitialized) {
            return;
        }

        synchronized (this) {
            if (bucketInitialized) {
                return;
            }

            boolean bucketExists = minioClient.bucketExists(
                    BucketExistsArgs.builder()
                            .bucket(bucketName)
                            .build()
            );
            if (!bucketExists) {
                minioClient.makeBucket(
                        MakeBucketArgs.builder()
                                .bucket(bucketName)
                                .build()
                );
            }

            minioClient.setBucketPolicy(
                    SetBucketPolicyArgs.builder()
                            .bucket(bucketName)
                            .config(buildPublicReadPolicy())
                            .build()
            );
            bucketInitialized = true;
        }
    }

    private String buildObjectName(String folder, String originalFilename) {
        String normalizedFolder = normalizeFolder(folder);
        String extension = extractExtension(originalFilename);
        String fileName = UUID.randomUUID() + extension;
        return normalizedFolder.isEmpty() ? fileName : normalizedFolder + "/" + fileName;
    }

    private String normalizeFolder(String folder) {
        if (folder == null || folder.isBlank()) {
            return "";
        }
        return folder.replace('\\', '/')
                .replaceAll("^/+", "")
                .replaceAll("/+$", "");
    }

    private String extractExtension(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            return ".jpg";
        }

        int dotIndex = originalFilename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == originalFilename.length() - 1) {
            return ".jpg";
        }

        String extension = originalFilename.substring(dotIndex).toLowerCase(Locale.ROOT);
        return extension.length() > 10 ? ".jpg" : extension;
    }

    private String resolveContentType(String contentType, String objectName) {
        if (contentType != null && !contentType.isBlank()) {
            return contentType;
        }

        String lowerObjectName = objectName.toLowerCase(Locale.ROOT);
        if (lowerObjectName.endsWith(".png")) {
            return "image/png";
        }
        if (lowerObjectName.endsWith(".webp")) {
            return "image/webp";
        }
        if (lowerObjectName.endsWith(".gif")) {
            return "image/gif";
        }
        return "image/jpeg";
    }

    private String buildObjectUrl(String objectName) {
        return buildBucketBaseUrl() + objectName;
    }

    private String buildBucketBaseUrl() {
        String normalizedEndpoint = endpoint.endsWith("/") ? endpoint : endpoint + "/";
        return normalizedEndpoint + bucketName + "/";
    }

    private String buildPublicReadPolicy() {
        return (
                "{\n" +
                "  \"Version\": \"2012-10-17\",\n" +
                "  \"Statement\": [\n" +
                "    {\n" +
                "      \"Effect\": \"Allow\",\n" +
                "      \"Principal\": {\"AWS\": [\"*\"]},\n" +
                "      \"Action\": [\"s3:GetObject\"],\n" +
                "      \"Resource\": [\"arn:aws:s3:::%s/*\"]\n" +
                "    }\n" +
                "  ]\n" +
                "}\n"
        ).formatted(bucketName);
    }
}
