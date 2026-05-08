// src/services/mangadex/tags.ts
import { mdFetch } from './client';
import { mapTag } from './mappers';
import type { Tag } from '@/types/manga';
import type { MdTag, MdListResponse } from './types';

export async function listTags(): Promise<Tag[]> {
  const res = await mdFetch<MdListResponse<MdTag>>('/manga/tag');
  return res.data.map(mapTag);
}
