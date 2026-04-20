USE vibe_music;

UPDATE tb_banner
SET banner_url = CASE MOD(id, 6)
  WHEN 0 THEN '/uploads/songCovers/137fcf38-a6ea-41fb-a0b4-4b71d1d75841-I-Wish-You-Would-(Voice-Memo-Taylor-Swift-qq.webp'
  WHEN 1 THEN '/uploads/songCovers/13116f3e-1b04-4d8c-809b-d9a4e194430b-My-Dilemma-2.0-Selena-Gomez-qq.webp'
  WHEN 2 THEN '/uploads/songCovers/12ce5319-697d-4e09-89c4-77100f75dee2-Born-To-Be-Yours-Kygo-qq.webp'
  WHEN 3 THEN '/uploads/songCovers/128c7612-f5c8-4535-ace0-5ed67f18e2df-Maps-Maroon-5-qq.webp'
  WHEN 4 THEN '/uploads/songCovers/0ffd7f42-5c19-4d81-9c21-5e7dbdb1601b-If-I-Lose-Myself-OneRepublic-qq.webp'
  ELSE '/uploads/songCovers/0f4f4f0a-80ac-4ed2-ab13-5c6a8aba284c-test-drive-Ariana-Grande-qq.webp'
END
WHERE banner_url IN (
  '/uploads/banners/banner-focus.svg',
  '/uploads/banners/banner-night.svg'
);

UPDATE tb_playlist
SET cover_url = CASE MOD(id, 8)
  WHEN 0 THEN '/uploads/songCovers/137fcf38-a6ea-41fb-a0b4-4b71d1d75841-I-Wish-You-Would-(Voice-Memo-Taylor-Swift-qq.webp'
  WHEN 1 THEN '/uploads/songCovers/13116f3e-1b04-4d8c-809b-d9a4e194430b-My-Dilemma-2.0-Selena-Gomez-qq.webp'
  WHEN 2 THEN '/uploads/songCovers/12ce5319-697d-4e09-89c4-77100f75dee2-Born-To-Be-Yours-Kygo-qq.webp'
  WHEN 3 THEN '/uploads/songCovers/128c7612-f5c8-4535-ace0-5ed67f18e2df-Maps-Maroon-5-qq.webp'
  WHEN 4 THEN '/uploads/songCovers/0ffd7f42-5c19-4d81-9c21-5e7dbdb1601b-If-I-Lose-Myself-OneRepublic-qq.webp'
  WHEN 5 THEN '/uploads/songCovers/0f4f4f0a-80ac-4ed2-ab13-5c6a8aba284c-test-drive-Ariana-Grande-qq.webp'
  WHEN 6 THEN '/uploads/songCovers/0c10ab42-534b-4b69-9d9f-2a3a50dabb3f-Perfect-Ed-Sheeran-qq.webp'
  ELSE '/uploads/songCovers/07752301-7457-4bf5-aa95-6c2ed8914340-Bet-My-Heart-Maroon-5-qq.webp'
END
WHERE cover_url IN (
  '/uploads/playlists/playlist-focus.svg',
  '/uploads/playlists/playlist-night.svg'
);
