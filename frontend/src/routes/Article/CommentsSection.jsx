import { useState, useEffect } from "react";
import CommentEditor from "../../components/CommentEditor";
import CommentList from "../../components/CommentList";
import api from "../../utils/api";

function CommentsSection() {
  const [commentTrigger, setCommentTrigger] = useState({});
  const [commentsList, setCommentsList] = useState([]);
  // 点赞请求状态锁，存储正在处理点赞请求的评论ID，防止重复提交
  const [pendingLikeIds, setPendingLikeIds] = useState(new Set());

  // 初始加载/刷新评论列表
  useEffect(() => {
    const fetchComments = async () => {
      const articleId = window.location.pathname.split('/').pop();
      try {
        const res = await api.get(`/articles/${articleId}/comments`);
        setCommentsList(res.data.comments || []);
      } catch (err) {
        console.error('获取评论列表失败:', err);
      }
    };
    fetchComments();
  }, [commentTrigger]);

  const handleUpdates = (payload) => {
    if (payload?.id) {
      // 新评论提交成功后追加到列表头部
      setCommentsList(prev => [payload, ...prev]);
    } else {
      // 触发全量刷新标记
      setCommentTrigger({ ...payload });
    }
  };

  // 点赞/取消点赞切换处理，带重复点击拦截锁，本地乐观更新状态
  const handleLikeToggle = async (commentId) => {
    // 正在请求中直接拦截，避免重复提交
    if (pendingLikeIds.has(commentId)) return;
    
    // 标记当前评论点赞请求正在进行
    setPendingLikeIds(prev => new Set(prev).add(commentId));
    
    try {
      // 调用后端点赞切换接口
      await api.post(`/comments/${commentId}/toggle-like`);
      // 本地乐观更新点赞状态和计数，实时更新页面展示
      setCommentsList(prev => prev.map(comment => {
        if (comment.id === commentId) {
          return {
            ...comment,
            isLiked: !comment.isLiked,
            likeCount: comment.isLiked ? Math.max(0, comment.likeCount - 1) : comment.likeCount + 1
          };
        }
        return comment;
      }));
    } catch (err) {
      console.error('点赞操作失败:', err);
    } finally {
      // 移除请求锁，允许后续操作
      setPendingLikeIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(commentId);
        return newSet;
      });
    }
  };

  return (
    <div className="row">
      <div className="col-xs-12 col-md-8 offset-md-2">
        <CommentEditor updateComments={handleUpdates} />
        <CommentList 
          comments={commentsList}
          triggerUpdate={commentTrigger} 
          updateComments={handleUpdates}
          onLikeToggle={handleLikeToggle}
          pendingLikeIds={pendingLikeIds}
        />
      </div>
    </div>
  );
}

export default CommentsSection;