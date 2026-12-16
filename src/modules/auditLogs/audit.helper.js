import AuditLog from "../../DB/model/auditLog.model.js"

export const logAudit=async(data)=>{
    try{
        await AuditLog.create(data)
    }catch(error){
        console.error('falied to write audit log',error);
    }
}