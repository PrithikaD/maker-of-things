export type Startup = {
  id: string;
  name: string;
  slug: string;
  segment: string;
  founders: string[];
  amountRaised: string;
  stage: string;
  investors: string[];
  whatTheyDo: string;
  industry: string[]; // array of industry page IDs (relation)
  howItWorks: string;
  competitors: string[];
  youtubeLink: string;
  spotifyLink: string;
  essayLink: string;
  image: string;
  brandColor: string;
  brandAccent: string;
  logoUrl: string;
};