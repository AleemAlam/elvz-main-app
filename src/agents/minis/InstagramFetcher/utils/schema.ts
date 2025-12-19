import { z } from 'zod'

//  Example of the instagram profile and posts
// {
//   inputUrl: 'https://www.instagram.com/foveablue',
//   id: '71784678410',
//   username: 'foveablue',
//   url: 'https://www.instagram.com/foveablue',
//   fullName: 'FOVEA BLUE 💙',
//   biography: '👓 glasses that make you feel good \n' +
//     '☀️ more energy\n' +
//     '🌙 better sleep\n' +
//     '🛡️ Warsaw Uni of Technology confirmed effectiveness\n' +
//     '🐈‍⬛ created by @karolionne',
//   externalUrls: [ [Object], [Object] ],
//   externalUrl: 'https://foveablue.com/pl',
//   externalUrlShimmed: 'https://l.instagram.com/?u=https%3A%2F%2Ffoveablue.com%2Fpl&e=AT1nYUvit_W8yiSA-Fa4Iv3EonL5mC6bQjlANSGNOC-52ofX-MP8nD9juMvz0b_Kv5Kc-HlPppBe9DpDzA6FyJi5GCdTHe47',
//   followersCount: 3519,
//   followsCount: 67,
//   hasChannel: false,
//   highlightReelCount: 4,
//   isBusinessAccount: false,
//   joinedRecently: false,
//   businessCategoryName: 'Product/service',
//   private: false,
//   verified: true,
//   profilePicUrl: 'https://scontent-ord5-1.cdninstagram.com/v/t51.2885-19/502579668_17868245328398411_380807282748815313_n.jpg?stp=dst-jpg_e0_s150x150_tt6&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby43MzAuYzIifQ&_nc_ht=scontent-ord5-1.cdninstagram.com&_nc_cat=111&_nc_oc=Q6cZ2QEdOvxIPFX7QCfMkg1UYWuxTWb8o2R0cHz05YHDG-E1qdegkJ69ekdOWDn3PJVFJjI&_nc_ohc=OMFzCoqhwVwQ7kNvwFsBSkp&_nc_gid=rhMzExwGSYrFH5Xs6bjawQ&edm=AOQ1c0wBAAAA&ccb=7-5&oh=00_AfiDBLsYklWYemIIcAVFec_Wci9Eflq4NNAbWNXahKAq9w&oe=691DB6F1&_nc_sid=8b3546',
//   profilePicUrlHD: 'https://scontent-ord5-1.cdninstagram.com/v/t51.2885-19/502579668_17868245328398411_380807282748815313_n.jpg?stp=dst-jpg_s320x320_tt6&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby43MzAuYzIifQ&_nc_ht=scontent-ord5-1.cdninstagram.com&_nc_cat=111&_nc_oc=Q6cZ2QEdOvxIPFX7QCfMkg1UYWuxTWb8o2R0cHz05YHDG-E1qdegkJ69ekdOWDn3PJVFJjI&_nc_ohc=OMFzCoqhwVwQ7kNvwFsBSkp&_nc_gid=rhMzExwGSYrFH5Xs6bjawQ&edm=AOQ1c0wBAAAA&ccb=7-5&oh=00_AfjAwUziHd9uKymx3Lg8EYyFah4MJklUjWFXvrQZZnjHLQ&oe=691DB6F1&_nc_sid=8b3546',
//   igtvVideoCount: 0,
//   relatedProfiles: [],
//   latestIgtvVideos: [],
//   postsCount: 158,
//   latestPosts: [
//     [Object], [Object],
//     [Object], [Object],
//     [Object], [Object],
//     [Object], [Object],
//     [Object], [Object],
//     [Object], [Object]
//   ],
//   fbid: '17841471952303084'
// }
// ]

export const ProfileSchema = z.object({
  inputUrl: z.string().url().optional(),
  id: z.string().optional(),
  username: z.string().optional(),
  url: z.string().url().optional(),
  fullName: z.string().optional(),
  biography: z.string().optional(),
  externalUrls: z.array(z.any()).optional(),
  externalUrl: z.string().url().optional().nullable(),
  externalUrlShimmed: z.string().url().optional(),
  followersCount: z.number().optional(),
  followsCount: z.number().optional(),
  hasChannel: z.boolean().optional(),
  highlightReelCount: z.number().optional(),
  isBusinessAccount: z.boolean().optional(),
  joinedRecently: z.boolean().optional(),
  businessCategoryName: z.string().optional(),
  private: z.boolean().optional(),
  verified: z.boolean().optional(),
  profilePicUrl: z.string().url().optional(),
  profilePicUrlHD: z.string().url().optional(),
  igtvVideoCount: z.number().optional(),
  relatedProfiles: z.array(z.any()).optional(),
  latestIgtvVideos: z.array(z.any()).optional(),
  postsCount: z.number().optional(),
  latestPosts: z.array(z.any()).optional(),
  fbid: z.string().optional(),
})

// Schema for tagged user in posts
const TaggedUserSchema = z.object({
  full_name: z.string().optional(),
  id: z.string().optional(),
  is_verified: z.boolean().optional(),
  profile_pic_url: z.string().url().optional(),
  username: z.string().optional(),
})

// Schema for the instagram post
export const PostSchema = z.object({
  id: z.string().optional(),
  type: z
    .enum(['Video', 'Image', 'Carousel', 'Sidecar'])
    .optional()
    .describe('The type of the post'),
  shortCode: z.string().optional(),
  caption: z.string().optional().nullable(),
  hashtags: z.array(z.string()).optional(),
  mentions: z.array(z.string()).optional(),
  url: z.string().url().optional(),
  commentsCount: z.number().optional().describe('The number of comments'),
  dimensionsHeight: z.number().optional(),
  dimensionsWidth: z.number().optional(),
  displayUrl: z.string().url().optional(),
  images: z.array(z.string().url()).optional(),
  videoUrl: z.string().url().optional(),
  alt: z.string().nullable().optional(),
  likesCount: z.number().optional().describe('The number of likes'),
  videoViewCount: z.number().optional().describe('The number of video views'),
  timestamp: z.string().optional().describe('The timestamp of the post'),
  childPosts: z.array(z.any()).optional(),
  ownerUsername: z.string().optional(),
  ownerId: z.string().optional(),
  productType: z.string().optional(),
  taggedUsers: z.array(TaggedUserSchema).optional(),
  isPinned: z.boolean().optional(),
  isCommentsDisabled: z.boolean().optional(),
})
