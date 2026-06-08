import request from '@/utils/request'

const likeComment = async (slug, commentId) => {
  try {
    const res = await request.post(`/articles/${slug}/comments/${commentId}/like`)
    return res.data
  } catch (err) {
    throw err
  }
}

export default likeComment