"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { removeBackground } from "@imgly/background-removal";
import {
    RiUploadCloud2Line,
    RiLoader5Line,
    RiDownloadLine,
    RiCheckDoubleLine,
    RiDeleteBinLine
} from "@remixicon/react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ImageComparison } from "./image-comparison";
import { cn } from "@/lib/utils";

type AppState = "idle" | "processing" | "success" | "error";

export function BackgroundRemover() {
    const [state, setState] = useState<AppState>("idle");
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [processedImage, setProcessedImage] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [loadingText, setLoadingText] = useState("Initializing AI...");

    const processImage = async (file: File) => {
        try {
            setState("processing");
            setLoadingText("Loading image...");

            const objectUrl = URL.createObjectURL(file);
            setOriginalImage(objectUrl);

            // Artificial delay for UI smoothness if needed, but imgly takes time anyway
            setLoadingText("Removing background...");

            const blob = await removeBackground(file, {
                progress: (key: string, current: number, total: number) => {
                    const percent = Math.round((current / total) * 100);
                    setLoadingText(`Processing: ${percent}%`);
                }
            });

            const processedUrl = URL.createObjectURL(blob);
            setProcessedImage(processedUrl);
            setState("success");
        } catch (err) {
            console.error(err);
            setErrorMsg("Failed to process image. Please try again.");
            setState("error");
        }
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            processImage(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.webp']
        },
        maxFiles: 1,
        multiple: false
    });

    const reset = () => {
        setState("idle");
        setOriginalImage(null);
        setProcessedImage(null);
        setErrorMsg(null);
    };

    const downloadImage = () => {
        if (processedImage) {
            const link = document.createElement("a");
            link.href = processedImage;
            link.download = "background-removed-checkered.png";
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    return (
        <div className="w-full">
            <AnimatePresence mode="wait">
                {state === "idle" && (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="w-full"
                    >
                        <div
                            {...getRootProps()}
                            className={cn(
                                "group relative border-2 border-dashed border-muted-foreground/25 rounded-xl p-10 md:p-16 bg-card hover:bg-secondary/50 transition-all duration-300 cursor-pointer min-h-[300px] flex flex-col items-center justify-center",
                                isDragActive && "border-primary bg-secondary/50 scale-[0.99]"
                            )}
                        >
                            <input {...getInputProps()} />
                            <div className="mb-6 p-5 rounded-full bg-secondary group-hover:bg-background border border-border transition-colors shadow-sm">
                                <RiUploadCloud2Line className="w-10 h-10 text-foreground" />
                            </div>

                            <h3 className="text-2xl font-bold tracking-tight mb-2 text-foreground">
                                {isDragActive ? "Drop to upload" : "Upload an image"}
                            </h3>

                            <p className="text-muted-foreground text-base mb-8 text-center max-w-sm font-medium">
                                Drag and drop or click to select. <br />
                                <span className="text-sm opacity-70 font-normal">Supports PNG, JPG, WebP</span>
                            </p>

                            <Button size="lg" className="rounded-full px-8 h-12 text-sm font-semibold shadow-lg hover:translate-y-[-2px] transition-transform">
                                Upload
                            </Button>
                        </div>
                    </motion.div>
                )}

                {state === "processing" && (
                    <motion.div
                        key="processing"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col items-center justify-center min-h-[400px] border border-border rounded-xl bg-card p-12 shadow-sm"
                    >
                        <RiLoader5Line className="w-16 h-16 text-foreground animate-spin mb-8" />
                        <h3 className="text-2xl font-bold tracking-tight mb-2">{loadingText}</h3>
                        <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">Client-Side Processing</p>
                    </motion.div>
                )}

                {state === "error" && (
                    <motion.div
                        key="error"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center min-h-[300px] border border-destructive/20 bg-destructive/5 rounded-xl p-12 text-center"
                    >
                        <p className="text-destructive font-bold text-lg mb-6">{errorMsg}</p>
                        <Button onClick={reset} variant="destructive" size="lg">Try Again</Button>
                    </motion.div>
                )}

                {state === "success" && originalImage && processedImage && (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full"
                    >
                        <div className="space-y-8">
                            <div className="w-full flex justify-center">
                                <ImageComparison
                                    beforeImage={originalImage}
                                    afterImage={processedImage}
                                    className="rounded-xl border border-border shadow-lg"
                                />
                            </div>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-card border border-muted-foreground/25 rounded-xl shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full">
                                        <RiCheckDoubleLine className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground">Ready for download</h3>
                                        <p className="text-sm text-muted-foreground">Matches industry standard quality.</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 w-full md:w-auto">
                                    <Button
                                        onClick={reset}
                                        variant="outline"
                                        className="flex-1 md:flex-none h-12 px-6 border-2 font-semibold hover:bg-secondary"
                                    >
                                        <RiDeleteBinLine className="mr-2 w-4 h-4" /> New Image
                                    </Button>
                                    <Button
                                        onClick={downloadImage}
                                        className="flex-1 md:flex-none h-12 px-8 text-base font-bold shadow-lg"
                                    >
                                        <RiDownloadLine className="mr-2 w-5 h-5" /> Download PNG
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
