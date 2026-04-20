package cn.edu.seig.vibemusic.service.impl;

import cn.edu.seig.vibemusic.constant.MessageConstant;
import cn.edu.seig.vibemusic.service.LocalFileService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class LocalFileServiceImpl implements LocalFileService {

    @Value("${file.upload.path:uploads}")
    private String uploadPath;

    @Override
    public String uploadFile(MultipartFile file, String folder) {
        try {
            return uploadFile(file.getBytes(), file.getOriginalFilename(), folder);
        } catch (IOException e) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED + ": " + e.getMessage());
        }
    }

    @Override
    public String uploadFile(byte[] fileBytes, String originalFilename, String folder) {
        if (fileBytes == null || fileBytes.length == 0) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED);
        }

        String safeOriginalFilename = normalizeFilename(originalFilename);
        String extension = getExtension(safeOriginalFilename);
        String baseName = stripExtension(safeOriginalFilename);
        String fileName = UUID.randomUUID() + "-" + baseName + extension;

        String folderPath = uploadPath + File.separator + folder;
        File dir = new File(folderPath);
        if (!dir.exists() && !dir.mkdirs()) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED);
        }

        String filePath = folderPath + File.separator + fileName;
        try {
            Files.write(Paths.get(filePath), fileBytes);
        } catch (IOException e) {
            throw new RuntimeException(MessageConstant.FILE_UPLOAD + MessageConstant.FAILED + ": " + e.getMessage());
        }

        return "/uploads/" + folder + "/" + fileName;
    }

    @Override
    public void deleteFile(String fileUrl) {
        try {
            if (!isLocalUploadUrl(fileUrl)) {
                return;
            }

            String relativePath = extractRelativeUploadPath(fileUrl);
            if (relativePath == null || relativePath.isBlank()) {
                return;
            }

            String filePath = uploadPath + File.separator + relativePath.replace("/", File.separator);
            Path path = Paths.get(filePath);
            Files.deleteIfExists(path);
        } catch (IOException e) {
            System.err.println("Delete file failed: " + fileUrl + ", error: " + e.getMessage());
        }
    }

    @Override
    public boolean isLocalUploadUrl(String fileUrl) {
        if (fileUrl == null || fileUrl.isBlank()) {
            return false;
        }

        String normalized = fileUrl.trim().replace("\\", "/");
        if (normalized.contains("://")) {
            return normalized.contains("/uploads/");
        }

        return normalized.startsWith("/uploads/")
                || normalized.startsWith("uploads/")
                || normalized.contains("/uploads/")
                || !normalized.startsWith("/");
    }

    private String normalizeFilename(String originalFilename) {
        String fallbackName = "file.jpg";
        if (originalFilename == null || originalFilename.isBlank()) {
            return fallbackName;
        }

        String sanitized = originalFilename.replaceAll("[\\\\/:*?\"<>|]", "-").trim();
        return sanitized.isEmpty() ? fallbackName : sanitized;
    }

    private String getExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf(".");
        if (lastDotIndex < 0 || lastDotIndex == filename.length() - 1) {
            return ".jpg";
        }

        return filename.substring(lastDotIndex);
    }

    private String stripExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf(".");
        if (lastDotIndex <= 0) {
            return filename;
        }

        return filename.substring(0, lastDotIndex);
    }

    private String extractRelativeUploadPath(String fileUrl) {
        String normalized = fileUrl.trim().replace("\\", "/");
        if (normalized.isEmpty()) {
            return null;
        }

        if (normalized.startsWith("/uploads/")) {
            return normalized.substring("/uploads/".length());
        }

        if (normalized.startsWith("uploads/")) {
            return normalized.substring("uploads/".length());
        }

        int uploadsIndex = normalized.indexOf("/uploads/");
        if (uploadsIndex >= 0) {
            return normalized.substring(uploadsIndex + "/uploads/".length());
        }

        if (normalized.contains("://")) {
            return null;
        }

        return normalized.replaceFirst("^/+", "");
    }
}
