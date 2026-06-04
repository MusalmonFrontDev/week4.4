import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { fetchUserProfile, fetchUserSkills, addUserSkill } from '../store/userSlice';
import { fetchFeed, createPost, toggleLike, toggleRepost, deletePost, editPost, addComment, fetchComments } from '../store/feedSlice';

export default function Feed() {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, skills, isLoading: isUserLoading } = useSelector((state: RootState) => state.user);
  const { posts, isLoading: isFeedLoading } = useSelector((state: RootState) => state.feed);

  const [isComposing, setIsComposing] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [activeMenuPostId, setActiveMenuPostId] = useState<string | null>(null);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState('');
  const [postImage, setPostImage] = useState<string | null>(null);
  const [isAddingSkill, setIsAddingSkill] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');

  useEffect(() => {
    dispatch(fetchUserProfile());
    dispatch(fetchFeed());
  }, [dispatch]);

  useEffect(() => {
    if (profile?.id) {
      dispatch(fetchUserSkills(profile.id));
    }
  }, [dispatch, profile?.id]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() && !postImage) return;
    await dispatch(createPost({ content: postContent, imageUrl: postImage }));
    setPostContent('');
    setPostImage(null);
    setIsComposing(false);
  };

  const handleLike = (id: string) => dispatch(toggleLike(id));
  const handleRepost = (id: string) => dispatch(toggleRepost(id));

  const toggleMenu = (postId: string) => {
    setActiveMenuPostId(prev => prev === postId ? null : postId);
  };

  const handleDeletePost = async (postId: string) => {
    try {
      await dispatch(deletePost(postId)).unwrap();
      setActiveMenuPostId(null);
    } catch (err: any) {
      alert(`Delete failed: ${err}`);
      setActiveMenuPostId(null);
    }
  };

  const startEditPost = (post: any) => {
    setEditingPostId(post.id);
    setEditContent(post.content || post.text || '');
    setActiveMenuPostId(null);
  };

  const handleSaveEdit = async (postId: string) => {
    if (!editContent.trim()) return;
    try {
      await dispatch(editPost({ postId, content: editContent })).unwrap();
      setEditingPostId(null);
    } catch (err: any) {
      alert(`Edit failed: ${err}`);
    }
  };

  const handleToggleComment = (postId: string) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
    } else {
      setActiveCommentPostId(postId);
      setCommentContent('');
      const post = posts.find(p => p.id === postId);
      if (post && !post.comments) {
        dispatch(fetchComments(postId));
      }
    }
  };

  const handlePostComment = async (postId: string) => {
    if (!commentContent.trim()) return;
    try {
      await dispatch(addComment({ postId, content: commentContent })).unwrap();
      setCommentContent('');
      // Do not collapse the comment section so the user can view their new comment
    } catch (err: any) {
      alert(`Comment failed: ${err}`);
    }
  };

  const handleAddSkill = async () => {
    if (!newSkillName.trim()) return;
    try {
      await dispatch(addUserSkill(newSkillName)).unwrap();
      setNewSkillName('');
      setIsAddingSkill(false);
    } catch (err: any) {
      alert(`Failed to add skill: ${err}`);
    }
  };

  const defaultAvatar = "https://lh3.googleusercontent.com/aida-public/AB6AXuCVSgLreOYQGsojaowInuX4U02Fnd4jf7BfQXrFe-qiqbmP49ucp-vZbyWSwYFfxa_9aBAnTUtuTr19weNdcdOlqcl8rJD5_9fl-L6Dpv7fkgl_VS2mN8z_9oNmuy19jri7VP0egnpmDPdhqOZHOB_HKtGNBBNTbViqWD9jmMFReyGskGzRdxvokYh3D8FxJEBg7gXdOTwDBpdg2pD9xadk1iC7D9GwexOisTfqq5uJgLFxGbSN2NF6bCpkb0cUEn94p6rwH63zd9Je";

  const getAvatarUrl = (url: string | undefined | null) => {
    if (!url) return defaultAvatar;
    if (url.startsWith('http')) return url;
    return `https://backendaijob-1.onrender.com/api/Upload/photo/${url}`;
  };

  return (
    <main className="max-w-container-max mx-auto px-lg py-xl grid grid-cols-1 md:grid-cols-12 gap-gutter">
        {/* Left Sidebar: Profile Summary */}
        <aside className="md:col-span-3 space-y-lg">
          <div className="bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm border border-surface-variant">
            <div className="h-16 bg-primary-container relative">
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
                <img alt="User Profile" className="w-20 h-20 rounded-full border-4 border-surface-container-lowest object-cover bg-white" src={getAvatarUrl(profile?.avatarUrl)} />
              </div>
            </div>
            <div className="pt-12 pb-lg px-lg text-center border-b border-surface-variant">
              {isUserLoading ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-surface-variant rounded w-3/4 mx-auto"></div>
                  <div className="h-3 bg-surface-variant rounded w-1/2 mx-auto"></div>
                </div>
              ) : (
                <>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">{profile?.fullName || 'Anonymous'}</h2>
                  <p className="text-body-sm text-on-surface-variant mt-xs">{profile?.headline || profile?.role || 'Member'}</p>
                </>
              )}
            </div>
            <div className="p-md space-y-sm">
              <div className="flex justify-between items-center group cursor-pointer">
                <span className="text-label-sm text-on-surface-variant group-hover:text-primary transition-colors">Connections</span>
                <span className="text-label-sm font-bold text-primary">{profile?.connectionsCount || 0}</span>
              </div>
              <div className="flex justify-between items-center group cursor-pointer">
                <span className="text-label-sm text-on-surface-variant group-hover:text-primary transition-colors">Profile views</span>
                <span className="text-label-sm font-bold text-primary">{profile?.profileViews || 0}</span>
              </div>
            </div>
            <div className="p-md bg-surface-container-low border-t border-surface-variant">
              <Link className="flex items-center gap-sm text-label-sm text-primary font-bold" to="#">
                <span className="material-symbols-outlined text-sm">bookmark</span>
                My Items
              </Link>
            </div>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-md shadow-sm border border-surface-variant">
            <h3 className="font-label-md text-label-md text-on-surface mb-md">Recent</h3>
            <div className="space-y-sm text-body-sm text-on-surface-variant">
              {/* Dynamic skills displayed below */}
            </div>
            
            <div className="mt-lg pt-md border-t border-surface-variant">
              <div className="flex justify-between items-center mb-md">
                <h3 className="font-label-md text-label-md text-on-surface">Skills</h3>
                <button onClick={() => setIsAddingSkill(true)} className="text-on-surface-variant hover:bg-surface-container p-xs rounded-full transition-colors flex items-center justify-center">
                  <span className="material-symbols-outlined text-sm">add</span>
                </button>
              </div>
              {isAddingSkill && (
                <div className="mb-sm">
                  <input 
                    type="text" 
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="New skill..."
                    className="w-full bg-surface-container rounded p-xs text-body-sm focus:outline-none focus:ring-1 focus:ring-primary mb-xs"
                  />
                  <div className="flex justify-end gap-xs">
                    <button onClick={() => setIsAddingSkill(false)} className="text-body-sm text-on-surface-variant px-2 hover:bg-surface-variant rounded transition-colors">Cancel</button>
                    <button onClick={handleAddSkill} className="text-body-sm text-primary font-bold px-2 hover:bg-surface-variant rounded transition-colors">Add</button>
                  </div>
                </div>
              )}
              <div className="flex flex-wrap gap-xs">
                {skills?.map((skill: any, idx: number) => (
                  <span key={skill.id || idx} className="bg-surface-container text-on-surface-variant px-sm py-xs rounded-full text-xs font-label-sm border border-surface-variant">
                    {skill.name || skill.skillName || skill.skill?.name || 'Skill'}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Center Feed */}
        <div className="md:col-span-6 space-y-lg">
          {/* Start a Post Box */}
          <div className="bg-surface-container-lowest rounded-xl p-lg shadow-sm border border-surface-variant">
            <div className="flex gap-md mb-md">
              <img alt="User" className="w-12 h-12 rounded-full object-cover" src={getAvatarUrl(profile?.avatarUrl)} />
              {isComposing ? (
                <div className="flex-1">
                  <textarea 
                    className="w-full bg-surface-container rounded-lg p-sm focus:outline-none focus:ring-2 focus:ring-primary/20 border-none font-body-md resize-none"
                    rows={3}
                    placeholder="What do you want to talk about?"
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    autoFocus
                  />
                  {postImage && (
                    <div className="relative mt-sm">
                      <img src={postImage} alt="Preview" className="w-full max-h-64 object-cover rounded-lg border border-surface-variant" />
                      <button 
                        onClick={() => setPostImage(null)} 
                        className="absolute top-2 right-2 bg-surface-container-highest text-on-surface p-xs rounded-full shadow-sm hover:bg-surface-variant transition-colors flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined text-sm">close</span>
                      </button>
                    </div>
                  )}
                  <div className="flex justify-end gap-sm mt-sm">
                    <button onClick={() => { setIsComposing(false); setPostImage(null); }} className="px-md py-xs text-on-surface-variant hover:bg-surface-variant rounded-full font-label-md transition-colors">Cancel</button>
                    <button onClick={handleCreatePost} className="px-md py-xs bg-primary text-on-primary rounded-full font-label-md hover:opacity-90 transition-opacity disabled:opacity-50" disabled={!postContent.trim() && !postImage}>Post</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setIsComposing(true)} className="flex-1 text-left px-lg py-sm bg-surface-container rounded-full text-on-surface-variant hover:bg-surface-variant transition-colors font-body-md">
                  Start a post with AI assistance...
                </button>
              )}
            </div>
            {!isComposing && (
              <div className="flex justify-between items-center pt-xs">
                <label className="flex items-center gap-sm text-on-surface-variant hover:bg-surface-container p-sm rounded-lg transition-colors font-label-md cursor-pointer">
                  <span className="material-symbols-outlined text-primary">image</span>
                  Media
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                    handleImageUpload(e);
                    setIsComposing(true); // Open compose if not already open
                  }} />
                </label>
                <button className="flex items-center gap-sm text-on-surface-variant hover:bg-surface-container p-sm rounded-lg transition-colors font-label-md">
                  <span className="material-symbols-outlined text-secondary">event</span>
                  Event
                </button>
                <button className="flex items-center gap-sm text-on-surface-variant hover:bg-surface-container p-sm rounded-lg transition-colors font-label-md">
                  <span className="material-symbols-outlined text-tertiary">article</span>
                  Write article
                </button>
              </div>
            )}
          </div>

          {/* Feed Posts */}
          {isFeedLoading && posts.length === 0 ? (
            <div className="text-center py-xl text-on-surface-variant">Loading posts...</div>
          ) : posts.map((post) => (
            <article key={post.id} className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant overflow-hidden">
              <div className="p-lg">
                <div className="flex justify-between items-start mb-md">
                  <div className="flex gap-md">
                    <img alt="Author" className="w-12 h-12 rounded-lg object-cover" src={getAvatarUrl(post.authorAvatar)} />
                    <div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface leading-tight">{post.authorName || 'User'}</h4>
                      <p className="text-body-sm text-on-surface-variant">{post.authorRole || 'Member'} • {new Date(post.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="relative">
                    <button onClick={() => toggleMenu(post.id)} className="text-on-surface-variant hover:bg-surface-container p-xs rounded-full">
                      <span className="material-symbols-outlined">more_horiz</span>
                    </button>
                    {activeMenuPostId === post.id && (
                      <div className="absolute right-0 mt-1 w-32 bg-surface-container-lowest border border-surface-variant rounded-md shadow-lg z-10 py-xs">
                        <button onClick={() => startEditPost(post)} className="w-full text-left px-md py-sm text-body-sm text-on-surface hover:bg-surface-container transition-colors">Edit</button>
                        <button onClick={() => handleDeletePost(post.id)} className="w-full text-left px-md py-sm text-body-sm text-error hover:bg-surface-container transition-colors">Delete</button>
                      </div>
                    )}
                  </div>
                </div>
                {editingPostId === post.id ? (
                  <div className="mb-lg">
                    <textarea 
                      className="w-full bg-surface-container rounded-lg p-sm focus:outline-none focus:ring-2 focus:ring-primary/20 border-none font-body-md resize-none mb-sm"
                      rows={3}
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                    />
                    <div className="flex justify-end gap-sm">
                      <button onClick={() => setEditingPostId(null)} className="px-md py-xs text-on-surface-variant hover:bg-surface-variant rounded-full font-label-md transition-colors">Cancel</button>
                      <button onClick={() => handleSaveEdit(post.id)} className="px-md py-xs bg-primary text-on-primary rounded-full font-label-md hover:opacity-90 transition-opacity">Save</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-body-md text-on-surface mb-lg leading-relaxed whitespace-pre-wrap">
                    {post.content || post.text || ''}
                  </p>
                )}
                {(post.imageUrl || post.image || post.photoUrl || post.media || post.picture || post.attachmentUrl) && (
                  <div className="mb-lg rounded-xl overflow-hidden border border-surface-variant bg-surface-container-low flex justify-center">
                    <img src={post.imageUrl || post.image || post.photoUrl || post.media || post.picture || post.attachmentUrl} alt="Post media" className="w-full h-auto object-contain max-h-[500px]" />
                  </div>
                )}
                <div className="flex items-center justify-between py-sm border-b border-surface-variant mb-sm">
                  <div className="flex items-center gap-xs">
                    <div className="flex -space-x-1">
                      <span className="w-5 h-5 bg-primary rounded-full flex items-center justify-center ring-2 ring-surface-container-lowest">
                        <span className="material-symbols-outlined text-[10px] text-on-primary" style={{ fontVariationSettings: "'FILL' 1" }}>thumb_up</span>
                      </span>
                    </div>
                    <span className="text-label-sm text-on-surface-variant">{post.likeCount ?? (post as any).likes ?? 0}</span>
                  </div>
                  <div className="flex gap-md">
                    <span className="text-label-sm text-on-surface-variant hover:text-primary cursor-pointer">{post.commentsCount ?? post.comments?.length ?? (post as any).comments ?? 0} comments</span>
                    <span className="text-label-sm text-on-surface-variant hover:text-primary cursor-pointer">{post.repostCount ?? (post as any).reposts ?? 0} reposts</span>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-xs">
                  <button onClick={() => handleLike(post.id)} className={`flex-1 flex items-center justify-center gap-sm py-sm rounded-lg transition-colors font-label-md ${post.isLikedByMe || (post as any).likedByMe || (post as any).hasLiked ? 'text-primary bg-primary/10' : 'text-on-surface-variant hover:bg-surface-container'}`}>
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: post.isLikedByMe || (post as any).likedByMe || (post as any).hasLiked ? "'FILL' 1" : "'FILL' 0" }}>thumb_up</span>
                    Like
                  </button>
                  <button onClick={() => handleToggleComment(post.id)} className="flex-1 flex items-center justify-center gap-sm py-sm rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors font-label-md">
                    <span className="material-symbols-outlined text-lg">comment</span>
                    Comment
                  </button>
                  <button onClick={() => handleRepost(post.id)} className={`flex-1 flex items-center justify-center gap-sm py-sm rounded-lg transition-colors font-label-md ${post.isRepostedByMe || (post as any).repostedByMe || (post as any).hasReposted ? 'text-primary bg-primary/10' : 'text-on-surface-variant hover:bg-surface-container'}`}>
                    <span className="material-symbols-outlined text-lg">sync</span>
                    Repost
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-sm py-sm rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors font-label-md">
                    <span className="material-symbols-outlined text-lg">send</span>
                    Send
                  </button>
                </div>
                
                {activeCommentPostId === post.id && (
                  <div className="pt-sm border-t border-surface-variant mt-sm space-y-md">
                    {post.comments && post.comments.length > 0 && (
                      <div className="space-y-sm mb-md max-h-64 overflow-y-auto pr-sm custom-scrollbar">
                        {post.comments.map((comment: any, idx: number) => (
                          <div key={comment.id || idx} className="flex gap-sm">
                            <img alt="User" className="w-8 h-8 rounded-full object-cover" src={getAvatarUrl(comment.authorAvatar)} />
                            <div className="bg-surface-container rounded-2xl px-md py-sm flex-1">
                              <h5 className="font-label-sm font-bold text-on-surface text-sm">{comment.authorName || 'User'}</h5>
                              <p className="text-body-sm text-on-surface mt-xs leading-tight">{comment.content || comment.text || ''}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-sm">
                      <img alt="User" className="w-8 h-8 rounded-full object-cover" src={getAvatarUrl(profile?.avatarUrl)} />
                      <div className="flex-1 flex gap-sm">
                        <input
                          type="text"
                          className="flex-1 bg-surface-container rounded-full px-md py-sm focus:outline-none focus:ring-2 focus:ring-primary/20 border-none font-body-sm"
                          placeholder="Add a comment..."
                          value={commentContent}
                          onChange={(e) => setCommentContent(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handlePostComment(post.id)}
                        />
                        <button 
                          onClick={() => handlePostComment(post.id)}
                          disabled={!commentContent.trim()}
                          className="px-md py-xs bg-primary text-on-primary rounded-full font-label-md hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          Post
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
  );
}
