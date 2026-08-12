import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:8000" });

export const getPipelines = () => API.get("/pipelines/");
export const getPredictions = () => API.get("/pipelines/predictions");
export const getHealingActions = () => API.get("/pipelines/healing");
export const getStats = () => API.get("/pipelines/stats");