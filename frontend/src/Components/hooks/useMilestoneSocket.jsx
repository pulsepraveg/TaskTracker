// src/hooks/useMilestoneSocket.js
import { useEffect, useRef } from "react";

const useMilestoneSocket = ({ milestoneIds = [], onMessage }) => {
  const socketsRef = useRef({});

  useEffect(() => {
    milestoneIds.forEach((id) => {
      if (!id || socketsRef.current[id]) return;

      const socket = new WebSocket(`ws://192.168.0.194:8000/ws/milestones/${id}/`);
      socketsRef.current[id] = socket;

      socket.onopen = () => {
        console.log(`WebSocket connected: Milestone ${id}`);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage?.(data, id);
        } catch (err) {
          console.error("Failed to parse WebSocket message", err);
        }
      };

      socket.onclose = (e) => {
        console.warn(`WebSocket closed for milestone ${id}`, e.reason);
        delete socketsRef.current[id];
      };

      socket.onerror = (e) => {
        console.error(`WebSocket error for milestone ${id}`, e);
        socket.close();
      };
    });

    return () => {
      Object.values(socketsRef.current).forEach((socket) => socket.close());
      socketsRef.current = {};
    };
  }, [milestoneIds, onMessage]);
};

export default useMilestoneSocket;
