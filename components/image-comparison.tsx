"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { RiArrowLeftRightLine } from "@remixicon/react";
import { cn } from "@/lib/utils";

interface ImageComparisonProps {
    beforeImage: string;
    afterImage: string;
    className?: string;
}

export function ImageComparison({
    beforeImage,
    afterImage,
    className,
}: ImageComparisonProps) {
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMove = useCallback(
        (clientX: number) => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
            const percentage = (x / rect.width) * 100;
            setSliderPosition(percentage);
        },
        []
    );

    const onMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
        handleMove(e.clientX);
    };

    const onTouchStart = (e: React.TouchEvent) => {
        setIsDragging(true);
        handleMove(e.touches[0].clientX);
    };

    useEffect(() => {
        const handleMouseUp = () => setIsDragging(false);
        const handleMouseMove = (e: MouseEvent) => {
            if (isDragging) {
                e.preventDefault();
                handleMove(e.clientX);
            }
        };
        const handleTouchMove = (e: TouchEvent) => {
            if (isDragging) {
                // e.preventDefault(); // Sometimes needed for preventing scroll, but touch-action handles it better usually
                handleMove(e.touches[0].clientX);
            }
        };

        if (isDragging) {
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
            window.addEventListener("touchmove", handleTouchMove, { passive: false });
            window.addEventListener("touchend", handleMouseUp);
        }

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
            window.removeEventListener("touchmove", handleTouchMove);
            window.removeEventListener("touchend", handleMouseUp);
        };
    }, [isDragging, handleMove]);

    return (
        <div
            ref={containerRef}
            className={cn(
                "relative w-fit h-auto mx-auto overflow-hidden rounded-xl select-none group cursor-ew-resize bg-white",
                className
            )}
            style={{ touchAction: 'none' }}
            onMouseDown={onMouseDown}
            onTouchStart={onTouchStart}
        >
            {/* 
         LAYER 1: Background (After Image - The "Processed" one) 
         This image defines the natural size of the container. 
      */}

            {/* Checkerboard background for transparency */}
            <div className="absolute inset-0 z-0 pointer-events-none bg-[url('https://res.cloudinary.com/practicaldev/image/fetch/s--70242277--/c_limit%2Cf_auto%2Cfl_progressive%2Cq_auto%2Cw_880/https://dev-to-uploads.s3.amazonaws.com/i/1wwdyw5de8avrdkgtz5n.png')] bg-repeat bg-[length:20px_20px]" />

            {/* Base Image: The Processed one. IT MUST BE w-full h-auto to set container height. */}
            {/* Use draggable=false to prevent ghost dragging interaction */}
            {/* ADDED: max-h-[65vh] to prevent it from being too tall on desktop */}
            <img
                src={afterImage}
                alt="Background Removed"
                className="block w-auto h-auto max-w-full max-h-[60vh] pointer-events-none relative z-10"
                draggable={false}
            />

            <div className="absolute top-4 right-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md z-20 pointer-events-none">
                Removed Background
            </div>

            {/* Clipped Layer: The Original Image. Absolute positioned over the base. */}
            <div
                className="absolute top-0 left-0 bottom-0 z-30 overflow-hidden"
                style={{ width: `${sliderPosition}%` }}
            >
                {/* Important: This image matches the dimensions of the parent's content box.
            However, since the parent is sized by the Base Image, we can just use absolute w-full h-full.
            But we need to ensure it doesn't stretch if aspect ratios differ (though they shouldn't here).
            Since it's 1:1 same source file effectively (just processed), w-full h-full works.
            
            Key trick for sliding: The image inside the clipped container must be FULL WIDTH of the PARENT, not the clipped container.
            So width: 100vw of parent? No.
            It should be width of parent. 
            However, `w-full` inside a width-constrained div refers to that div.
            So we need this inner image to be `w-[100/sliderPosition * 100]%`? No, simpler:
            Set `width` of inner image to match the container's width.
            
            BETTER WAY: 
            The clipped container is `absolute left-0 top-0 h-full width: X%`.
            The image inside is `absolute left-0 top-0 h-full w-[containerWidth]`. 
            How to get container width? 
            We can just set the image to `width: 100% of PARENT`. 
            Using `w-[100cw]` isn't valid.
            
            Standard CSS trick: 
            Container: relative.
            Clipped Div: absolute inset-0 w-[50%] overflow-hidden.
            Image inside: absolute inset-0 w-full h-full ??? -> This would squash the image into 50% width.
            
            CORRECT CSS:
            clipped-div { width: 50%; height: 100%; overflow: hidden; position: absolute; left: 0; top: 0; }
            img-inside { height: 100%; width: auto; max-width: none; } -> hard to match width exactly.
            
            Actually, if we use `ref` we can sync width. 
            OR, we can use the object-fit trick if we knew dimensions.
            
            Easiest solution for responsive non-squashed image in sliding pane:
            Use `width: 100% of parent`. 
            In CSS: `width: calc(100vw * something)`? No.
            
            We can rely on the fact that `img` renders same size.
            Let's try simply `object-cover` and `w-full h-full` relative to the PARENT? 
            No, relative to clipped div.
            
            Wait, if I set the inner image `width` to the pixel width of the container, it works.
            I have `rect.width` in `handleMove`.
            But on resize it breaks.
            
            Better approach: 
            1. Render Base Image (invisible or visible): Sets height.
            2. Render Top Image clipped. 
            
            CSS Solution:
            .clipped-wrapper { width: 50%; overflow: hidden; }
            .clipped-wrapper img { width: [PARENT_WIDTH]; } 
            To get parent width in CSS? We can't easily without container queries or calc.
            
            Actually, what if we use `object-fit: cover` and `w-full h-full` on BOTH, and ensure the parent is fixed aspect ratio? 
            We just REMOVED fixed aspect ratio.
            
            So we have to rely on content.
            
            Let's use `img` with `height: 100%` and `width: auto`? 
            If aspect ratios match, `h-full` implies `w-full` of the original bounding box.
            
            Let's allow the inner image to be `h-full w-auto max-w-none`. 
            This ensures it matches the height of the container (set by the other image). 
            If aspect ratio is same, width will match.
        */}
                <img
                    src={beforeImage}
                    alt="Original"
                    className="block h-full w-auto max-w-none object-cover pointer-events-none absolute left-0 top-0 z-10"
                    draggable={false}
                // Note: w-auto max-w-none allows it to overflow the clipped container to the right, maintaining aspect ratio. 
                // And h-full locks it to the container height (defined by base image).
                // Since aspect ratios are identical, Width will effectively be 100% of the parent container width.
                />

                <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-md z-20 pointer-events-none">
                    Original
                </div>
            </div>

            {/* Slider Handle */}
            <div
                className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-40 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                style={{ left: `${sliderPosition}%` }}
            >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-full p-2 shadow-lg text-black flex items-center justify-center hover:scale-110 transition-transform">
                    <RiArrowLeftRightLine size={20} />
                </div>
            </div>
        </div>
    );
}
