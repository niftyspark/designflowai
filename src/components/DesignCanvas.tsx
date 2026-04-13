'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';
import { useDesignStore } from '@/store/useDesignStore';
import { specToFabricJSON } from '@/lib/design-engine/fabric-converter';

export const DesignCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { currentDesign } = useDesignStore();
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 800,
      height: 600,
      backgroundColor: '#f3f4f6',
      preserveObjectStacking: true,
    });

    fabricCanvas.current = canvas;

    const handleResize = () => {
      if (!containerRef.current || !fabricCanvas.current) return;
      const { clientWidth, clientHeight } = containerRef.current;
      
      // Center the canvas in the container
      const designWidth = currentDesign?.meta.width || 1080;
      const designHeight = currentDesign?.meta.height || 1080;
      
      const scale = Math.min(
        (clientWidth - 100) / designWidth,
        (clientHeight - 100) / designHeight
      );
      
      setZoom(scale);
      
      fabricCanvas.current.setDimensions({
        width: designWidth * scale,
        height: designHeight * scale
      });
      
      fabricCanvas.current.setZoom(scale);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.dispose();
    };
  }, []);

  useEffect(() => {
    if (!fabricCanvas.current || !currentDesign) return;

    const loadDesign = async () => {
      const json = specToFabricJSON(currentDesign);
      await fabricCanvas.current?.loadFromJSON(json);
      fabricCanvas.current?.renderAll();
    };

    loadDesign();
  }, [currentDesign]);

  return (
    <div ref={containerRef} className="flex-1 bg-gray-100 relative flex items-center justify-center overflow-hidden">
      <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full shadow-sm text-xs font-medium text-gray-500 z-10">
        {Math.round(zoom * 100)}%
      </div>
      <div className="shadow-2xl bg-white">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
};
