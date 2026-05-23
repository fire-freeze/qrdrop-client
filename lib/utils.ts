import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const ADJECTIVES = ["Anonymous", "Fast", "Clever", "Brave", "Mighty", "Radiant", "Silent", "Neon", "Cyber", "Ghost", "Swift", "Rapid", "Stealth"];
const NOUNS = ["Fox", "Wolf", "Eagle", "Tiger", "Bear", "Panther", "Lion", "Shark", "Ninja", "Rider", "Pilot", "Runner", "Dropper"];

export function generatePeerName() {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    return `${adj} ${noun}`;
}

export function generateRoomName() {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)].toLowerCase();
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)].toLowerCase();
    const num = Math.floor(Math.random() * 100);
    return `${adj}-${noun}-${num}`;
}
