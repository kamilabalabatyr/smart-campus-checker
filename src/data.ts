import type { Room } from "@/types";

export const rooms: Room[] = [
  {
    id: "room-a101",
    name: "Room A-101",
    blocked: false,
    bookings: [
      { id: "b1", label: "Intro to CS Lecture", start: 600, end: 660 },
    ],
  },
  {
    id: "room-b202",
    name: "Room B-202",
    blocked: false,
    bookings: [
      { id: "b2", label: "Faculty Meeting", start: 540, end: 570 },
      { id: "b3", label: "Study Group", start: 840, end: 930 },
    ],
  },
  {
    id: "room-c303",
    name: "Room C-303",
    blocked: true,
    blockReason: "Under maintenance until further notice",
    bookings: [],
  },
];
