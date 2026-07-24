"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import type { DemoState } from "@/lib/types";

export function KitchenBoard() {
  const [state,setState]=useState<DemoState|null>(null); const [now,setNow]=useState(new Date());
  const refresh=useCallback(async()=>{const response=await fetch("/api/state",{cache:"no-store"});setState(await response.json());},[]);
  useEffect(()=>{const initial=setTimeout(()=>void refresh(),0);const timer=setInterval(()=>{void refresh();setNow(new Date());},1000);return()=>{clearTimeout(initial);clearInterval(timer);};},[refresh]);
  if(!state) return <div className="console-loading">Connecting kitchen board…</div>;
  const blocked=state.menuItems.filter((item)=>item.serviceBlocked);
  return <main className="kitchen-page"><header className="kitchen-top"><Link href="/app"><Logo/></Link><div className="kitchen-clock"><strong>{now.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</strong><span>Harbor House · live every second</span></div></header><section className={`kitchen-banner ${blocked.length?"blocked":""}`}><div><span className="eyebrow">Service decision</span><h1>{blocked.length?"Hold blocked items":"All items available"}</h1></div><span className={`status ${blocked.length?"blocked":"safe"}`} style={{color:"white"}}>{blocked.length?`${blocked.length} blocked`:"Clear to serve"}</span></section><section className="kitchen-grid">{state.menuItems.map((item)=><article className={`kitchen-item ${item.serviceBlocked?"blocked":""}`} key={item.id}><div><span className="eyebrow">{item.station}</span><h2>{item.name}</h2></div>{item.blockReason&&<p>{item.blockReason}</p>}<footer><span>{item.serviceBlocked?"Do not plate or serve":"Available for service"}</span><span className={`status ${item.serviceBlocked?"blocked":"safe"}`}>{item.serviceBlocked?"Blocked":"Available"}</span></footer></article>)}</section></main>;
}
