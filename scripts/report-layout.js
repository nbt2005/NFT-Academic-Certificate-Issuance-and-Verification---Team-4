const PDFDocument=require('pdfkit');
const fs=require('fs');
const W=507,L=44,R=L+W;
module.exports=function render(content,output){
 const doc=new PDFDocument({size:'A4',margin:L,bufferPages:true,autoFirstPage:false,info:{Title:content.title,Author:'Team 4'}});
 doc.pipe(fs.createWriteStream(output));
 const fonts=process.platform==='win32'?['C:/Windows/Fonts/arial.ttf','C:/Windows/Fonts/arialbd.ttf']:['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'];
 doc.registerFont('Body',fonts[0]);doc.registerFont('Bold',fonts[1]);
 function text(s){
  doc.font('SerifBody').fontSize(11).fillColor('#202020')
     .text(s,L,doc.y,{width:W,indent:18,align:'justify',lineGap:2.5});
  doc.moveDown(.6);
 }
 function small(s){
  doc.font('Body').fontSize(8.5).fillColor('#34443e').text(s,L,doc.y,{width:W,lineGap:2});
  doc.moveDown(.55);
 }
 function figureCaption(label){
  doc.font('SerifItalic').fontSize(10).fillColor('#26332e')
     .text(label,L+8,doc.y,{width:W-16,align:'center',lineGap:1});
  doc.moveDown(.7);
 }
 function heading(s){doc.font('Bold').fontSize(12).fillColor('#000000').text(s,L,doc.y,{width:W});doc.moveDown(.55);}
 function page(title){if(doc.page&&doc.y>789)throw Error('Page overflow before '+title);doc.addPage();doc.font('Bold').fontSize(8).fillColor('#536d62').text('TEAM 4  /  PROJECT 3  /  ACADEMIC CERTIFICATES',L,36,{width:W});doc.y=59;doc.font('Bold').fontSize(20).fillColor('#000000').text(title,L,doc.y,{width:W});doc.moveDown(.65);}
 function table(headers,rows,widths,fontSize=8.6){
  let y=doc.y;
  for(const [index,row]of [headers,...rows].entries()){
   const heights=row.map((v,k)=>{doc.font(index?'Body':'Bold').fontSize(fontSize);return doc.heightOfString(v,{width:widths[k]-14,lineGap:2});});
   const h=Math.max(...heights)+14;let x=L;
   row.forEach((v,k)=>{doc.rect(x,y,widths[k],h).fillAndStroke(index===0?'#244c3e':index%2?'#f0f4ef':'#ffffff','#d9d9d9');doc.font(index?'Body':'Bold').fontSize(fontSize).fillColor(index?'#19342b':'#ffffff').text(v,x+7,y+7,{width:widths[k]-14,lineGap:2});x+=widths[k];});
   y+=h;
  }doc.y=y+10;doc.x=L;
 }
 function figure(file,caption,height,crop=false){
  if(!fs.existsSync(file))throw Error('Missing evidence: '+file);
  const y=doc.y,im=doc.openImage(file);const actual=crop?height:Math.min(height,W*im.height/im.width);
  if(crop){doc.save().rect(L,y,W,actual).clip();doc.image(file,L,y,{width:W});doc.restore();}
  else doc.image(file,L,y,{fit:[W,actual],align:'center'});
  doc.rect(L,y,W,actual).lineWidth(.4).strokeColor('#d9d9d9').stroke();doc.y=y+actual+6;figureCaption(caption);
 }
 function box(x,y,w,h,label,size=10){doc.roundedRect(x,y,w,h,4).fillAndStroke('#eef3ed','#bfcec2');doc.font('Bold').fontSize(size).fillColor('#17392c').text(label,x+7,y+10,{width:w-14,align:'center'});}
 function arrow(x1,y1,x2,y2){doc.moveTo(x1,y1).lineTo(x2,y2).strokeColor('#5a7869').lineWidth(.8).stroke();const a=Math.atan2(y2-y1,x2-x1),n=5;doc.moveTo(x2,y2).lineTo(x2-n*Math.cos(a-.5),y2-n*Math.sin(a-.5)).moveTo(x2,y2).lineTo(x2-n*Math.cos(a+.5),y2-n*Math.sin(a+.5)).stroke();}
 // The cover follows the submitted DS 441 A title-page layout.
 doc.addPage();
 const serif=process.platform==='win32'?['C:/Windows/Fonts/times.ttf','C:/Windows/Fonts/timesbd.ttf']:['/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'];
 doc.registerFont('SerifBody',serif[0]);
 doc.registerFont('SerifItalic',process.platform==='win32'?'C:/Windows/Fonts/timesi.ttf':'/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf');
 function centered(value,y,size,bold=false){doc.font(serif[bold?1:0]).fontSize(size).fillColor('black').text(value,L,y,{width:W,align:'center'});}
 centered('DUY TAN UNIVERSITY',94,17,true);centered('Da Nang',124,14);
 centered('DS 441 A – Blockchain: Theory & Practices',185,14);
 centered('NFT Academic Certificate',267,27,true);centered('Issuance and Verification',300,27,true);
 centered('Team 4 – Project 3',355,14,true);
 function memberRow(name,id,y,bold=false){
  doc.font(serif[bold?1:0]).fontSize(12).text(name,185,y,{lineBreak:false}).text(id,331,y,{lineBreak:false});
 }
 memberRow('Member','Student ID',421,true);
 doc.moveTo(180,438).lineTo(411,438).lineWidth(.4).stroke();
 memberRow('Nguyễn Bá Thiện','29211164940',442);memberRow('Nguyễn Đăng Thịnh','29210258195',459);
 centered('November 28, 2026',746,14);
 page('Table of Contents');
 const sectionPages=[];
 function section(index,newPage=true){
  if(newPage)page(content.sections[index]);
  else {doc.font('Bold').fontSize(20).fillColor('black').text(content.sections[index],L,doc.y,{width:W});doc.moveDown(.65);}
  sectionPages[index]=doc.bufferedPageRange().count;
  doc.addNamedDestination('section-'+index,'XYZ',null,doc.y-45,null);
 }
 section(0);
 text(content.intro);text(content.scope);text(content.tech);figure('docs/ui-overview.png',content.overviewCaption,220);text(content.team.replace(/ \(\d{11}\)/g,''));
 section(1);text(content.designIntro);
 table(content.roleHeaders,content.roles,[88,419],9);
 heading(content.storageTitle);text(content.storage);
 table(content.apiHeaders,content.apis,[205,302],8.7);
 text(content.metadata);
 section(2);text(content.diagramIntro);
 let y=doc.y;box(L,y,225,35,'ERC721');box(326,y,225,35,'AccessControl');arrow(156,y+35,297,y+65);arrow(438,y+35,297,y+65);
 box(150,y+65,295,86,'AcademicCertificate\nCertificate + immutable URI + student index\nissue / revoke / get / verify',10);doc.y=y+160;figureCaption(content.classCaption);
 y=doc.y+2;box(L,y,135,43,'Not issued');box(230,y,135,43,'Active');box(416,y,135,43,'Revoked');arrow(179,y+21,230,y+21);arrow(365,y+21,416,y+21);doc.font('Body').fontSize(7).fillColor('#193b2c').text('issue',181,y+5,{width:46,align:'center'}).text('revoke',368,y+5,{width:45,align:'center'});doc.y=y+53;figureCaption(content.stateCaption);
 y=doc.y+3;const xs=[90,238,386,530],labels=['Issuer / verifier','Web + JSON','MetaMask','Contract / RPC'];
 xs.forEach((x,i)=>{doc.font('Bold').fontSize(8.4).fillColor('#193b2c').text(labels[i],x-44,y,{width:88,align:'center'});doc.moveTo(x,y+24).lineTo(x,y+242).dash(3,{space:3}).strokeColor('#b8c7bf').stroke().undash();});
 const flows=[[0,1,'1. Input student and metadata'],[1,1,'2. Save JSON; fill URI; fetch and hash'],[1,2,'3. Request issueCertificate signature'],[2,3,'4. Signed transaction; enforce role; mint'],[3,1,'5. Receipt + CertificateIssued tokenId'],[0,1,'6. Look up token / select comparison JSON'],[1,3,'7. eth_call getCertificate / verify'],[3,1,'8. Return revoked + hash comparison']];
 flows.forEach(([a,b,label],i)=>{const yy=y+42+i*25;if(a!==b)arrow(xs[a],yy,xs[b],yy);else{doc.circle(xs[a],yy,3).fill('#5a7869');}doc.font('Body').fontSize(8).fillColor('#142e24').text(label,L+8,yy-12,{width:W-16,align:'center'});});doc.y=y+253;figureCaption(content.sequenceCaption);
 section(3);text(content.securityIntro);
 table(content.securityHeaders,content.securityRows,[110,397],8.4);
 figure('docs/evidence/certificate-valid.png',content.validCaption,132,true);
 figure('docs/evidence/certificate-tampered.png',content.tamperedCaption,132,true);
 section(4);text(content.testIntro);
 table(content.testHeaders,content.testGroups,[347,60,100],8.6);
 const hardhat=fs.readFileSync('docs/test-hardhat.txt','utf8').match(/\d+ passing[^\r\n]*/)?.[0];
 const ganache=fs.readFileSync('docs/test-results.txt','utf8').match(/\d+ passing[^\r\n]*/)?.[0];
 small(`Hardhat: ${hardhat}  |  Ganache: ${ganache}  |  Browser/storage: ${fs.readFileSync('docs/ui-results.txt','utf8').match(/\d+ passed[^\r\n]*/)?.[0]}`);
 const manifest=JSON.parse(fs.readFileSync('docs/evidence/manifest.json','utf8'));
 small(`Evidence: ${manifest.capturedAt} | EVM ${manifest.evmVersion} | chain ${manifest.chainId}\nContract: ${manifest.contract}`);
 figure('docs/evidence/test-log.png',content.testLogCaption,118);
 figure('docs/evidence/certificate-revoked.png',content.revokedCaption,130,true);
 text(content.manual);
 section(5);text(content.gasMethod);
 const off=JSON.parse(fs.readFileSync('docs/gas-unoptimized.json')),on=JSON.parse(fs.readFileSync('docs/gas-optimized.json'));
 table(content.gasHeaders,on.map(r=>{const b=off.find(x=>x.operation===r.operation);return [r.operation,Number(b.gasUsed).toLocaleString('en-US'),Number(r.gasUsed).toLocaleString('en-US'),((Number(b.gasUsed)-Number(r.gasUsed))/Number(b.gasUsed)*100).toFixed(2)+'%'];}),[153,118,118,118],8.8);
 figure('docs/evidence/gas-deploy.png',content.gasCaption,75);
 text(content.gasAnalysis);small(content.gasBoundary);
 section(6);text(content.conclusion);doc.moveDown(1);
 section(7,false);for(const [label,url]of content.references){doc.font('Body').fontSize(10).fillColor('#213e31').text(label,L,doc.y,{width:W,link:url});doc.moveDown(.8);}
 const pages=doc.bufferedPageRange();
 if(doc.y>782)throw Error('Report layout overflow on final page');
 doc.switchToPage(1);
 content.sections.forEach((name,index)=>{
  const y=140+42*index;
  doc.font('Body').fontSize(12).fillColor('#172d27').text(name,L,y,{width:W-50,goTo:'section-'+index});
  doc.text(String(sectionPages[index]-2),R-38,y,{width:38,align:'right',goTo:'section-'+index});
  doc.moveTo(L,y+25).lineTo(R,y+25).lineWidth(.4).strokeColor('#cedbd3').stroke();
 });
 const frontPageCount = 2;
 const pageLabels = doc.ref({Nums:[0,{S:'r'},frontPageCount,{S:'D'}]});
 pageLabels.end();
 doc._root.data.PageLabels = pageLabels;
 for(let index=0;index<pages.count;index++){
  doc.switchToPage(index);

  doc.font('Body').fontSize(9).fillColor('#52635c');
  if(index>0)doc.text('Academic certificates  /  Team 4',L,804,{lineBreak:false});
  if(index<frontPageCount)continue;
  const number = String(index-frontPageCount+1);
  doc.text(number,R-doc.widthOfString(number),804,{lineBreak:false});
 }
 doc.end();console.log('Generated',output,'—',pages.count,'pages');
};
