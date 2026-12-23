"use client";
import {createContext,useContext,type ReactNode} from "react";
export const EmbeddedHeading=createContext(false);
export function SectionHeading({children}:{children:ReactNode}){
  const Tag=useContext(EmbeddedHeading)?"h2":"h1";
  return <Tag className="pageTitle">{children}</Tag>
}
