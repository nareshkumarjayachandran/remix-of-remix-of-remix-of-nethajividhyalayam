export interface SchoolVideo {
  title: string;
  url: string;
  category?: string;
  thumbnail?: string;
}

// All videos are locally hosted in public/videos/
export const schoolVideos: SchoolVideo[] = [
  {
    title: "Binding Activity",
    url: "/videos/campus-tour.mp4?v=school-sketch-20261224",
    category: "Activities",
    thumbnail: "/videos/thumbnails/campus-tour.jpg?v=school-sketch-20261224",
  },
  {
    title: "Colouring Activity",
    url: "/videos/annual-day.mp4?v=school-sketch-20261224",
    category: "Creative Arts",
    thumbnail: "/videos/thumbnails/annual-day.jpg?v=school-sketch-20261224",
  },
  {
    title: "Impression Activity",
    url: "/videos/sports-day.mp4?v=school-sketch-20261224",
    category: "Creative Arts",
    thumbnail: "/videos/thumbnails/sports-day.jpg?v=school-sketch-20261224",
  },
  {
    title: "Shapes Activity",
    url: "/videos/science-exhibition.mp4?v=school-sketch-20261224",
    category: "Academics",
    thumbnail: "/videos/thumbnails/science-exhibition.jpg?v=school-sketch-20261224",
  },
  {
    title: "Shishu Theatre",
    url: "/videos/cultural-program.mp4?v=shishu-lively-music-20261224",
    category: "Events",
    thumbnail: "/videos/thumbnails/cultural-program.jpg?v=school-sketch-20261224",
  },
  {
    title: "Yellow Fiesta",
    url: "/videos/classroom-activities.mp4?v=yellow-empty-space-20261224",
    category: "Events",
    thumbnail: "/videos/thumbnails/classroom-activities.jpg?v=yellow-empty-space-20261224",
  },
  // @ts-ignore{ title: "School Campus Tour", url: "https://www.youtube.com/embed/V1bFr2SWP1I", category: "Campus" },
  // @ts-ignore{ title: "Annual Day Celebrations", url: "https://www.youtube.com/embed/LXb3EKWsInQ", category: "Events" },
  // @ts-ignore{ title: "Sports Day Highlights", url: "https://www.youtube.com/embed/2lAe1cqCOXo", category: "Sports" },
  // @ts-ignore{ title: "Science Exhibition", url: "https://www.youtube.com/embed/GD0x33mENRg", category: "Academics" },
  // @ts-ignore{ title: "Cultural Program", url: "https://www.youtube.com/embed/RK1K2bCg4J8", category: "Events" },
  // @ts-ignore{ title: "Classroom Activities", url: "https://www.youtube.com/embed/WmVLcj-XKnM", category: "Academics" },
  // @ts-ignore{ title: "Library & Labs", url: "https://www.youtube.com/embed/daSRTfnp3Qo", category: "Campus" },
  // @ts-ignore{ title: "Parent-Teacher Meet", url: "https://www.youtube.com/embed/Sagg08DrO5U", category: "Events" },
  // @ts-ignore{ title: "Republic Day Parade", url: "https://www.youtube.com/embed/6ZfuNTqbHE8", category: "Events" },
  // @ts-ignore{ title: "Graduation Ceremony", url: "https://www.youtube.com/embed/9bZkp7q19f0", category: "Events" },
];

// Hero section shows all videos; filter with .filter(v => v.showInHero) if needed
export const heroVideos = schoolVideos;
