export type VideoComment = {
  id: string;
  author: string;
  text: string;
  createdAt: string;
};

export type SocialVideo = {
  id: string;
  title: string;
  description: string;
  url: string;
  poster: string;
  author: string;
  handle: string;
  likes: number;
  shares: number;
  product: string;
  comments: VideoComment[];
  likedByMe?: boolean;
};

export type VideosResponse = {
  videos: SocialVideo[];
  count: number;
};

export type LikeResponse = {
  ok: true;
  videoId: string;
  likes: number;
  liked: boolean;
};

export type ShareResponse = {
  ok: true;
  videoId: string;
  shares: number;
  platform: string;
};

export type CommentResponse = {
  ok: true;
  videoId: string;
  comment: VideoComment;
};
