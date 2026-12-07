export const CONSULTING_URL = "https://www.studiocappapometto.it/"

export const projectContributors = {
  webeepSync: ["Tommaso Morganti", "Dario Crosa", "Elia Pontiggia", "Gilberto Brambilla", "Federico Grandi"],
  auth: ["Tommaso Morganti", "Bianca Roberta Ianosel", "Gabriele Viganò", "Alessandro Gioia"],
  infrastructure: ["Tommaso Morganti", "Lorenzo Corallo", "Federico Grandi", "Elia Maggioni", "Gabriele Viganò"],
  telegramBot: ["Tommaso Morganti"],
  liveAudience: ["Bianca Roberta Ianosel"],
  backend: ["Bianca Roberta Ianosel", "Gabriele Viganò", "Alessandro Gioia"],
  adminDashboard: ["Bianca Roberta Ianosel", "Gabriele Viganò", "Alessandro Gioia"],
  aule: ["Gabriele Viganò"],
}

export const websiteGroups = {
  design: {
    icon: "palette",
    entries: [
      { name: "Caterina Viola", role: "designSystem" },
      { name: "Simone Re", role: "mainDesigner" },
      { name: "Enrico Zoia", role: "mainDesigner" },
      { name: "Elios Speroni", role: "mainDesigner" },
      { name: "Daria Bila" },
      { name: "Giulia Romano" },
    ],
  },
  development: {
    icon: "code",
    entries: [
      { name: "Bianca Roberta Ianosel", role: "mainDeveloper" },
      { name: "Lorenzo Corallo", role: "developerReviewer" },
      { name: "Tommaso Morganti", role: "glassReviewer" },
      { name: "Marco Sollo" },
      { name: "Simone Palermo" },
      { name: "Alessandro Gioia", role: "developer" },
    ],
  },
  management: {
    icon: "users",
    entries: [{ name: "Gabriele Viganò", role: "designLead" }],
  },
} as const
