package cn.edu.seig.vibemusic.service.impl;

import io.minio.MinioClient;
import io.minio.RemoveObjectArgs;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MinioServiceImplTest {

    @Mock
    private MinioClient minioClient;

    private MinioServiceImpl minioService;

    @BeforeEach
    void setUp() {
        minioService = new MinioServiceImpl(minioClient);
        ReflectionTestUtils.setField(minioService, "bucketName", "vibe-music-data");
        ReflectionTestUtils.setField(minioService, "endpoint", "http://localhost:9000");
    }

    @Test
    void shouldIgnoreDeleteForNonMinioUrl() throws Exception {
        minioService.deleteFile("http://localhost:8080/uploads/songCovers/test.jpg");

        verify(minioClient, never()).removeObject(any(RemoveObjectArgs.class));
    }

    @Test
    void shouldDeleteObjectForManagedMinioUrl() throws Exception {
        minioService.deleteFile("http://localhost:9000/vibe-music-data/songCovers/test.jpg");

        ArgumentCaptor<RemoveObjectArgs> captor = ArgumentCaptor.forClass(RemoveObjectArgs.class);
        verify(minioClient).removeObject(captor.capture());
        assertEquals("vibe-music-data", captor.getValue().bucket());
        assertEquals("songCovers/test.jpg", captor.getValue().object());
    }

    @Test
    void shouldCreateBucketAndReturnPublicUrlWhenUploadingBytes() throws Exception {
        when(minioClient.bucketExists(any())).thenReturn(false);

        String fileUrl = minioService.uploadFile(new byte[]{1, 2, 3}, "cover.png", "songCovers", "image/png");

        verify(minioClient).bucketExists(any());
        verify(minioClient).makeBucket(any());
        verify(minioClient).setBucketPolicy(any());
        verify(minioClient).putObject(any());
        assertTrue(fileUrl.startsWith("http://localhost:9000/vibe-music-data/songCovers/"));
        assertTrue(fileUrl.endsWith(".png"));
    }
}
