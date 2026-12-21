import { USER_EMAIL, USER_PASSWORD } from "../../config/service.js";
import nodemailer from "nodemailer";


const transporter = nodemailer.createTransport({
    service:'gmail',
    auth:{
        user:USER_EMAIL,
        pass:USER_PASSWORD
    }
})

export const sendEmail=async(to,subject,html='',text='')=>{
    await transporter.sendMail({
    from:`"GDG Benha" <${USER_EMAIL}`,
    to:to,
    subject:subject,
    html:html
    })

}