"use client"

import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { ArrowRight } from "lucide-react"
import Link from "next/link"

interface LiquidMetalButtonProps {
  label?: string
  href?: string
  onClick?: () => void
  viewMode?: "text" | "icon"
  size?: "default" | "sm" | "lg"
  type?: "button" | "submit" | "reset"
  disabled?: boolean
  className?: string
}

export function LiquidMetalButton({
  label = "Explore Spaces",
  href,
  onClick,
  viewMode = "text",
  size = "default",
  type = "button",
  disabled = false,
  className = "",
}: LiquidMetalButtonProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([])
  const [isMounted, setIsMounted] = useState(false)
  const shaderRef = useRef<HTMLDivElement>(null)
  const shaderMount = useRef<any>(null)
  const buttonRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null)
  const rippleId = useRef(0)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const dimensions = useMemo(() => {
    if (viewMode === "icon") {
      return {
        width: 46,
        height: 46,
        innerWidth: 42,
        innerHeight: 42,
        shaderWidth: 46,
        shaderHeight: 46,
      }
    }
    if (size === "sm") {
      return {
        width: 140,
        height: 42,
        innerWidth: 136,
        innerHeight: 38,
        shaderWidth: 140,
        shaderHeight: 42,
      }
    }
    if (size === "lg") {
      return {
        width: 200,
        height: 54,
        innerWidth: 194,
        innerHeight: 48,
        shaderWidth: 200,
        shaderHeight: 54,
      }
    }
    return {
      width: 180,
      height: 50,
      innerWidth: 174,
      innerHeight: 44,
      shaderWidth: 180,
      shaderHeight: 50,
    }
  }, [viewMode, size])

  useEffect(() => {
    if (!isMounted) return

    const styleId = "shader-canvas-style-happigo"
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style")
      style.id = styleId
      style.textContent = `
        .shader-container-happigo canvas {
          width: 100% !important;
          height: 100% !important;
          display: block !important;
          position: absolute !important;
          top: 0 !important;
          left: 0 !important;
          border-radius: 100px !important;
        }
        @keyframes ripple-happigo {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.7;
          }
          100% {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
          }
        }
      `
      document.head.appendChild(style)
    }

    let isCancelled = false

    const loadShader = async () => {
      try {
        const { liquidMetalFragmentShader, ShaderMount } = await import("@paper-design/shaders")

        if (isCancelled || !shaderRef.current) return

        if (shaderMount.current?.destroy) {
          shaderMount.current.destroy()
        }

        shaderMount.current = new ShaderMount(
          shaderRef.current,
          liquidMetalFragmentShader,
          {
            u_repetition: 4,
            u_softness: 0.55,
            u_shiftRed: 0.45,
            u_shiftBlue: 0.15,
            u_distortion: 0.05,
            u_contour: 0,
            u_angle: 45,
            u_scale: 7,
            u_shape: 1,
            u_offsetX: 0.1,
            u_offsetY: -0.1,
          },
          undefined,
          0.6,
        )
      } catch (error) {
        console.error("Failed to load liquid metal shader:", error)
      }
    }

    loadShader()

    return () => {
      isCancelled = true
      if (shaderMount.current?.destroy) {
        shaderMount.current.destroy()
        shaderMount.current = null
      }
    }
  }, [isMounted, dimensions.width, dimensions.height])

  const handleMouseEnter = () => {
    setIsHovered(true)
    shaderMount.current?.setSpeed?.(1.2)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    setIsPressed(false)
    shaderMount.current?.setSpeed?.(0.6)
  }

  const handleClick = (e: React.MouseEvent<any>) => {
    if (shaderMount.current?.setSpeed) {
      shaderMount.current.setSpeed(2.4)
      setTimeout(() => {
        if (isHovered) {
          shaderMount.current?.setSpeed?.(1.2)
        } else {
          shaderMount.current?.setSpeed?.(0.6)
        }
      }, 300)
    }

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const ripple = { x, y, id: rippleId.current++ }

      setRipples((prev) => [...prev, ripple])
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== ripple.id))
      }, 600)
    }

    onClick?.()
  }

  const content = (
    <div className={`relative inline-block ${className}`}>
      <div
        style={{
          perspective: "1000px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: `${dimensions.width}px`,
            height: `${dimensions.height}px`,
            transformStyle: "preserve-3d",
            transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
            transform: "none",
          }}
        >
          {/* Label Content Layer */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              transformStyle: "preserve-3d",
              transform: "translateZ(20px)",
              zIndex: 30,
              pointerEvents: "none",
            }}
          >
            {viewMode === "icon" ? (
              <ArrowRight
                size={18}
                style={{
                  color: "#FF6A00",
                  filter: "drop-shadow(0px 1px 3px rgba(0, 0, 0, 0.8))",
                  transition: "transform 0.3s ease",
                  transform: isHovered ? "translateX(2px)" : "none",
                }}
              />
            ) : (
              <span
                style={{
                  fontSize: size === "sm" ? "13px" : "15px",
                  color: "#FFFFFF",
                  fontWeight: 600,
                  letterSpacing: "-0.01em",
                  textShadow: "0px 1px 3px rgba(0, 0, 0, 0.7), 0 0 12px rgba(255, 106, 0, 0.4)",
                  transition: "transform 0.3s ease",
                  transform: isHovered ? "scale(1.03)" : "scale(1)",
                  whiteSpace: "nowrap",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <span>{label}</span>
                <ArrowRight className="h-4 w-4 text-[#FFA726] transition-transform duration-300" style={{ transform: isHovered ? "translateX(2px)" : "none" }} />
              </span>
            )}
          </div>

          {/* Inner Button Body Layer */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
              transform: `translateZ(10px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 20,
            }}
          >
            <div
              style={{
                width: `${dimensions.innerWidth}px`,
                height: `${dimensions.innerHeight}px`,
                margin: "3px",
                borderRadius: "100px",
                background: "linear-gradient(180deg, #1c1917 0%, #0c0a09 100%)",
                border: "1px solid rgba(255, 106, 0, 0.25)",
                boxShadow: isPressed
                  ? "inset 0px 2px 4px rgba(0, 0, 0, 0.6), inset 0px 1px 2px rgba(0, 0, 0, 0.4)"
                  : "inset 0px 1px 1px rgba(255, 106, 0, 0.2)",
                transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            />
          </div>

          {/* Shader Canvas Background Layer */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
              transformStyle: "preserve-3d",
              transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
              transform: `translateZ(0px) ${isPressed ? "translateY(1px) scale(0.98)" : "translateY(0) scale(1)"}`,
              zIndex: 10,
            }}
          >
            <div
              style={{
                height: `${dimensions.height}px`,
                width: `${dimensions.width}px`,
                borderRadius: "100px",
                boxShadow: isPressed
                  ? "0px 0px 0px 1px rgba(255, 106, 0, 0.5), 0px 2px 4px 0px rgba(0, 0, 0, 0.4)"
                  : isHovered
                    ? "0px 0px 0px 2px rgba(255, 106, 0, 0.7), 0px 16px 25px -4px rgba(255, 106, 0, 0.35), 0px 6px 12px 0px rgba(0, 0, 0, 0.2)"
                    : "0px 0px 0px 1px rgba(255, 106, 0, 0.3), 0px 12px 20px -5px rgba(255, 106, 0, 0.2), 0px 4px 8px 0px rgba(0, 0, 0, 0.15)",
                transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
                background: "transparent",
              }}
            >
              <div
                ref={shaderRef}
                className="shader-container-happigo"
                style={{
                  borderRadius: "100px",
                  overflow: "hidden",
                  position: "relative",
                  width: `${dimensions.shaderWidth}px`,
                  maxWidth: `${dimensions.shaderWidth}px`,
                  height: `${dimensions.shaderHeight}px`,
                }}
              />
            </div>
          </div>

          {/* Interactive Trigger Element */}
          {href ? (
            <Link
              href={href}
              ref={buttonRef as any}
              onClick={handleClick}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onMouseDown={() => setIsPressed(true)}
              onMouseUp={() => setIsPressed(false)}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: `${dimensions.width}px`,
                height: `${dimensions.height}px`,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                outline: "none",
                zIndex: 40,
                transformStyle: "preserve-3d",
                transform: "translateZ(25px)",
                overflow: "hidden",
                borderRadius: "100px",
                display: "block",
              }}
              aria-label={label}
            >
              {ripples.map((ripple) => (
                <span
                  key={ripple.id}
                  style={{
                    position: "absolute",
                    left: `${ripple.x}px`,
                    top: `${ripple.y}px`,
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(255, 106, 0, 0.6) 0%, rgba(255, 167, 38, 0) 70%)",
                    pointerEvents: "none",
                    animation: "ripple-happigo 0.6s ease-out",
                  }}
                />
              ))}
            </Link>
          ) : (
            <button
              type={type}
              disabled={disabled}
              ref={buttonRef as any}
              onClick={handleClick}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onMouseDown={() => setIsPressed(true)}
              onMouseUp={() => setIsPressed(false)}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: `${dimensions.width}px`,
                height: `${dimensions.height}px`,
                background: "transparent",
                border: "none",
                cursor: disabled ? "not-allowed" : "pointer",
                outline: "none",
                zIndex: 40,
                transformStyle: "preserve-3d",
                transform: "translateZ(25px)",
                overflow: "hidden",
                borderRadius: "100px",
              }}
              aria-label={label}
            >
              {ripples.map((ripple) => (
                <span
                  key={ripple.id}
                  style={{
                    position: "absolute",
                    left: `${ripple.x}px`,
                    top: `${ripple.y}px`,
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    background: "radial-gradient(circle, rgba(255, 106, 0, 0.6) 0%, rgba(255, 167, 38, 0) 70%)",
                    pointerEvents: "none",
                    animation: "ripple-happigo 0.6s ease-out",
                  }}
                />
              ))}
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return content
}
