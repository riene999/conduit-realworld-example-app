import request from '@/utils/request'

export default async function unlikeComment(slug, commentId) {
  return request.delete(`/articles/${slug}/comments/${commentId}/like`)
}