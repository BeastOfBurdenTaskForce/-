package cn.edu.seig.vibemusic.service.impl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;

class LocalFileServiceImplTest {

    @TempDir
    Path tempDir;

    private LocalFileServiceImpl localFileService;

    @BeforeEach
    void setUp() {
        localFileService = new LocalFileServiceImpl();
        ReflectionTestUtils.setField(localFileService, "uploadPath", tempDir.toString());
    }

    @Test
    void uploadFileReturnsRelativeUploadsPath() throws IOException {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "demo-track.wav",
                "audio/wav",
                "demo-audio".getBytes(StandardCharsets.UTF_8)
        );

        String uploadedPath = localFileService.uploadFile(file, "songs");

        assertThat(uploadedPath).startsWith("/uploads/songs/").endsWith(".wav");
        Path songDirectory = tempDir.resolve("songs");
        try (Stream<Path> files = Files.list(songDirectory)) {
            assertThat(files).hasSize(1);
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/uploads/songs/demo.wav",
            "http://localhost:8080/uploads/songs/demo.wav",
            "songs/demo.wav"
    })
    void deleteFileHandlesUploadBasedPaths(String fileUrl) throws IOException {
        Path songFile = tempDir.resolve("songs").resolve("demo.wav");
        Files.createDirectories(songFile.getParent());
        Files.writeString(songFile, "demo-audio", StandardCharsets.UTF_8);

        localFileService.deleteFile(fileUrl);

        assertThat(songFile).doesNotExist();
    }
}
