export const stages = ["discovery","planning","development","testing","deployed","on_hold"] as const;
export type Stage = typeof stages[number];
export const stageLabels:Record<Stage,string>={discovery:"Discovery",planning:"Planning",development:"Development",testing:"Testing",deployed:"Deployed",on_hold:"On hold"};
export type Project={id:string;client_id:string;title:string;summary:string;stage:Stage;progress:number;due_date:string;created_at:string;updated_at:string;client_name?:string;client_email?:string};
export type Update={id:string;project_id:string;message:string;stage:Stage;progress:number;created_at:string};
export type Client={id:string;name:string;email:string;created_at:string};
