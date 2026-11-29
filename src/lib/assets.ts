export const img = {
  portrait: "/assets/Roberto-portrait.jpg",
  logo: "/assets/logo.jpeg",
  jungle: "/assets/jungle.png",
  hidden: "/assets/hidden.png",
  cv: "/assets/Roberto-Carcamo-CV-2026.pdf",
  barbara: "/assets/barbara.JPG",
  camila: "/assets/camila.JPG",
  gabriel: "/assets/gabriel.JPG",
  robert: "/assets/robert.jpg",
};

export type Project = { key: string; image: string | null; link: string; tech: string[] };
export const projects: Project[] = [
  {
    key: "sentinel",
    image: null,
    link: "https://github.com/Robbhedonic/sentinel",
    tech: ["Java", "Spring Boot", "C++", "Kafka", "Docker", "Terraform", "React"],
  },
  {
    key: "kubernetes",
    image: null,
    link: "https://github.com/Robbhedonic/kubernetes-minikube-aws",
    tech: ["Kubernetes", "AWS EKS", "Docker", "Ingress"],
  },
  {
    key: "containers",
    image: null,
    link: "https://github.com/Robbhedonic/containerization-api",
    tech: ["Python", "Flask", "PostgreSQL", "Docker Compose"],
  },
  {
    key: "films",
    image: "/assets/films-house.jpeg",
    link: "https://movie-star-react.vercel.app/",
    tech: ["React", "TypeScript", "REST API"],
  },
  {
    key: "calorie",
    image: "/assets/calorie-calculator.jpeg",
    link: "https://calorie-calculator-indol.vercel.app/",
    tech: ["React Native", "TypeScript"],
  },
  {
    key: "employeeScheduling",
    image: "/assets/employee-scheduling.jpeg",
    link: "https://employee-scheduling-delta.vercel.app/login",
    tech: ["Angular", "TypeScript", "SQL"],
  },
  {
    key: "quiz",
    image: "/assets/quiz.jpeg",
    link: "https://robbhedonic.github.io/JavascriptQuiz/",
    tech: ["JavaScript", "HTML", "CSS"],
  },
  {
    key: "pokemon",
    image: "/assets/pokemon.jpeg",
    link: "https://robbhedonic.github.io/Pokemon-Application-Game-JS/",
    tech: ["JavaScript", "REST API", "HTML", "CSS"],
  },
  {
    key: "firstWebsite",
    image: "/assets/f-w.jpeg",
    link: "https://robbhedonic.github.io/First-Website-JS/",
    tech: ["HTML", "CSS", "JavaScript"],
  },
  {
    key: "weatherApp",
    image: "/assets/weather-app.jpeg",
    link: "https://robbhedonic.github.io/Weather-App.Vue.js/",
    tech: ["Vue", "TypeScript", "Javascript"],
  },
];

export const social = {
  linkedin: "https://www.linkedin.com/in/roberto-carcamo-colivoro-0344b118a/",
  instagram: "https://www.instagram.com/",
  github: "https://github.com/Robbhedonic",
};
