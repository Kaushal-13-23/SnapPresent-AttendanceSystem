'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Scan, Sparkles, UserCheck } from 'lucide-react';

export interface ViewfinderFaceInfo {
  name?: string;
  studentId?: string;
  confidence?: number | null;
  box?: [number, number, number, number] | number[] | null; // [top, right, bottom, left]
  status?: string;
}

export interface ViewfinderProps {
  children: React.ReactNode;
  isScanning?: boolean;
  shutterFlash?: boolean;
  cornerSize?: number;
  roundedRadius?: string;
  className?: string;
  title?: string;
  badge?: string;
  scanStatus?: 'scanning' | 'matched' | 'unrecognized' | 'warming' | 'idle';
  detectedFace?: ViewfinderFaceInfo | null;
}

export function Viewfinder({
  children,
  isScanning = false,
  shutterFlash = false,
  cornerSize = 34,
  roundedRadius = 'rounded-3xl',
  className = '',
  title,
  badge,
  scanStatus = 'scanning',
  detectedFace = null,
}: ViewfinderProps) {
  const [flashActive, setFlashActive] = useState(false);

  useEffect(() => {
    if (shutterFlash) {
      setFlashActive(true);
      const timer = setTimeout(() => {
        setFlashActive(false);
      }, 450);
      return () => clearTimeout(timer);
    }
  }, [shutterFlash]);

  const isMatched = scanStatus === 'matched';
  const isUnrecognized = scanStatus === 'unrecognized';

  // Corner bracket color based on scanning state
  const bracketBorderColor = isMatched
    ? 'border-[#2E9E74]'
    : isUnrecognized
    ? 'border-[#D64567]'
    : 'border-[#8F76D9]';

  const bracketGlowClass = isMatched
    ? 'drop-shadow-[0_0_8px_rgba(46,158,116,0.8)]'
    : isUnrecognized
    ? 'drop-shadow-[0_0_8px_rgba(214,69,103,0.8)]'
    : 'drop-shadow-[0_0_8px_rgba(143,118,217,0.7)]';

  return (
    <div
      className={`relative overflow-hidden bg-[#1E1C2B] ${roundedRadius} border-2 transition-colors duration-300 ${
        isMatched
          ? 'border-[#2E9E74]'
          : isUnrecognized
          ? 'border-[#D64567]'
          : 'border-[#E7E0F5]'
      } shadow-soft-lg select-none ${className}`}
    >
      {/* Media Content (Webcam / Canvas) */}
      <div className="relative w-full h-full flex items-center justify-center">
        {children}
      </div>

      {/* Futuristic Cyber Matrix Background Grid */}
      <div className="absolute inset-0 pointer-events-none z-10 opacity-15">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="viewfinder-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#C9B6F2" strokeWidth="0.5" />
              <circle cx="16" cy="16" r="0.75" fill="#8F76D9" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#viewfinder-grid)" />
        </svg>
      </div>

      {/* Target Framing HUD Brackets in 4 Corners */}
      <div className="absolute inset-4 sm:inset-6 pointer-events-none z-15 transition-all duration-300">
        {/* Top-Left Bracket */}
        <div
          className={`absolute top-0 left-0 border-t-[3.5px] border-l-[3.5px] ${bracketBorderColor} ${bracketGlowClass} rounded-tl-xl transition-colors duration-300`}
          style={{ width: cornerSize, height: cornerSize }}
        />
        {/* Top-Right Bracket */}
        <div
          className={`absolute top-0 right-0 border-t-[3.5px] border-r-[3.5px] ${bracketBorderColor} ${bracketGlowClass} rounded-tr-xl transition-colors duration-300`}
          style={{ width: cornerSize, height: cornerSize }}
        />
        {/* Bottom-Left Bracket */}
        <div
          className={`absolute bottom-0 left-0 border-b-[3.5px] border-l-[3.5px] ${bracketBorderColor} ${bracketGlowClass} rounded-bl-xl transition-colors duration-300`}
          style={{ width: cornerSize, height: cornerSize }}
        />
        {/* Bottom-Right Bracket */}
        <div
          className={`absolute bottom-0 right-0 border-b-[3.5px] border-r-[3.5px] ${bracketBorderColor} ${bracketGlowClass} rounded-br-xl transition-colors duration-300`}
          style={{ width: cornerSize, height: cornerSize }}
        />

        {/* Center Crosshair Target & Rotating Radar */}
        <div className="absolute inset-0 flex items-center justify-center opacity-45 pointer-events-none">
          <div className="w-32 h-32 border border-[#C9B6F2]/30 rounded-full flex items-center justify-center">
            <div className="w-20 h-20 border border-dashed border-[#8F76D9]/50 rounded-full animate-[spin_10s_linear_infinite]" />
            <div className="absolute w-2 h-2 rounded-full bg-[#8F76D9] animate-ping" />
          </div>
          {/* Subtle horizontal/vertical center crosshairs */}
          <div className="absolute w-8 h-[1px] bg-[#C9B6F2]/60" />
          <div className="absolute h-8 w-[1px] bg-[#C9B6F2]/60" />
        </div>
      </div>

      {/* Dynamic Laser Sweeping Beam & Translucent Trailing Curtain */}
      {isScanning && (
        <motion.div
          initial={{ top: '2%' }}
          animate={{ top: '92%' }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
          className="absolute inset-x-0 pointer-events-none z-20 flex flex-col items-center"
        >
          {/* Laser Line */}
          <div
            className={`w-full h-[2.5px] transition-colors duration-300 ${
              isMatched
                ? 'bg-gradient-to-r from-transparent via-[#2E9E74] to-transparent drop-shadow-[0_0_12px_#2E9E74]'
                : isUnrecognized
                ? 'bg-gradient-to-r from-transparent via-[#D64567] to-transparent drop-shadow-[0_0_12px_#D64567]'
                : 'bg-gradient-to-r from-transparent via-[#C9B6F2] to-transparent drop-shadow-[0_0_12px_#8F76D9]'
            }`}
          />
          {/* Holographic Glowing Sweep Curtain */}
          <div
            className={`w-full h-14 bg-gradient-to-b transition-colors duration-300 pointer-events-none ${
              isMatched
                ? 'from-[#2E9E74]/25 to-transparent'
                : isUnrecognized
                ? 'from-[#D64567]/20 to-transparent'
                : 'from-[#8F76D9]/20 to-transparent'
            }`}
          />
        </motion.div>
      )}

      {/* Biometric Face Target Reticle Overlay when face is detected */}
      <AnimatePresence>
        {detectedFace && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-25 flex items-center justify-center pointer-events-none p-8"
          >
            {/* Targeted Reticle Box around center head position */}
            <div
              className={`relative w-48 sm:w-56 h-56 sm:h-64 border-2 rounded-2xl transition-colors duration-300 flex flex-col justify-between p-2.5 ${
                isMatched
                  ? 'border-[#2E9E74] bg-[#2E9E74]/10 shadow-[0_0_24px_rgba(46,158,116,0.35)]'
                  : isUnrecognized
                  ? 'border-[#D64567] bg-[#D64567]/10 shadow-[0_0_24px_rgba(214,69,103,0.3)]'
                  : 'border-[#8F76D9] bg-[#8F76D9]/10 shadow-[0_0_20px_rgba(143,118,217,0.3)]'
              }`}
            >
              {/* Top Face Reticle Tag */}
              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider flex items-center gap-1 ${
                    isMatched
                      ? 'bg-[#2E9E74] text-white'
                      : isUnrecognized
                      ? 'bg-[#D64567] text-white'
                      : 'bg-[#8F76D9] text-white'
                  }`}
                >
                  {isMatched ? (
                    <>
                      <UserCheck className="w-3 h-3" />
                      <span>{detectedFace.name || 'VERIFIED'}</span>
                    </>
                  ) : isUnrecognized ? (
                    <>
                      <AlertCircle className="w-3 h-3" />
                      <span>UNKNOWN FACE</span>
                    </>
                  ) : (
                    <>
                      <Scan className="w-3 h-3 animate-spin" />
                      <span>MATCHING VECTORS...</span>
                    </>
                  )}
                </span>

                {typeof detectedFace.confidence === 'number' && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs">
                    {detectedFace.confidence.toFixed(1)}%
                  </span>
                )}
              </div>

              {/* Center subtle scan line within target box */}
              <div className="w-full flex items-center justify-center opacity-60">
                <div className="w-12 h-12 border border-dashed border-white/40 rounded-full" />
              </div>

              {/* Bottom Student ID or Biometric Telemetry */}
              <div className="flex items-center justify-between text-[10px] font-mono text-white/90">
                <span>{detectedFace.studentId ? `ID: ${detectedFace.studentId}` : 'TRACKING FACE'}</span>
                <span>512-D</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shutter Flash Animation Overlay */}
      <AnimatePresence>
        {flashActive && (
          <motion.div
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
            className={`absolute inset-0 z-35 pointer-events-none ${
              isMatched ? 'bg-[#2E9E74]/40' : 'bg-white'
            }`}
          />
        )}
      </AnimatePresence>

      {/* Instant Verification Lock-On Notification Banner */}
      <AnimatePresence>
        {flashActive && isMatched && detectedFace?.name && (
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 1.05, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none p-4"
          >
            <div className="px-5 py-3 rounded-2xl bg-[#2E9E74]/95 backdrop-blur-md border-2 border-white text-white font-mono font-bold text-xs sm:text-sm shadow-2xl flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-white animate-bounce" />
              <span>VERIFIED: {detectedFace.name.toUpperCase()}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Info Overlay */}
      {(title || badge) && (
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-30 pointer-events-none">
          {title && (
            <div className="bg-[#2B2A3A]/85 backdrop-blur-md px-3.5 py-1.5 rounded-full text-white text-xs font-medium border border-white/10 shadow-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C9B6F2]" />
              <span>{title}</span>
            </div>
          )}
          {badge && (
            <div
              className={`text-white px-3 py-1 rounded-full text-[11px] font-mono font-semibold shadow-xs flex items-center gap-1.5 transition-colors ${
                isMatched
                  ? 'bg-[#2E9E74]'
                  : isUnrecognized
                  ? 'bg-[#D64567]'
                  : 'bg-[#8F76D9]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isMatched ? 'bg-white' : 'bg-[#BDEBD6]'
                } animate-pulse`}
              />
              <span>{badge}</span>
            </div>
          )}
        </div>
      )}

      {/* Bottom HUD Telemetry Overlay */}
      <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[9px] font-mono text-white/50 z-20 pointer-events-none">
        <span>FACENET-512 // 0.45 THRESHOLD</span>
        <span>AI BIOMETRIC CAMERA</span>
      </div>
    </div>
  );
}
