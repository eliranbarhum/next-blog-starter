'use client';

import { use } from 'react';
import ArticleEditor from '@/components/admin/ArticleEditor';

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditArticlePage({ params }: Props) {
  const { id } = use(params);
  return <ArticleEditor articleId={id} />;
}
