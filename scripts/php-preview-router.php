<?php
$root=dirname(__DIR__); $path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if(str_starts_with($path,'/sci-api/')) { $_SERVER['REQUEST_URI']=substr($_SERVER['REQUEST_URI'],strlen('/sci-api')); $_SERVER['SCRIPT_NAME']='/index.php'; $_SERVER['PHP_SELF']='/index.php'; require $root.'/backend/public/index.php'; return; }
if(preg_match('~^/news/(\d+)/?$~',$path,$m)){header('Location: /news/detail/?id='.$m[1],true,302);return;}
$public=realpath($root.'/frontend/out');$file=realpath($public.'/'.rawurldecode(ltrim($path,'/')));
if($file && is_dir($file)) $file=realpath($file.'/index.html');
if(!$file||!str_starts_with($file,$public.DIRECTORY_SEPARATOR)||!is_file($file)){http_response_code(404);$file=$public.'/404.html';}
$ext=strtolower(pathinfo($file,PATHINFO_EXTENSION));$mime=['html'=>'text/html; charset=utf-8','txt'=>'text/plain; charset=utf-8','css'=>'text/css','js'=>'application/javascript','json'=>'application/json','svg'=>'image/svg+xml','webp'=>'image/webp','png'=>'image/png','jpg'=>'image/jpeg','woff2'=>'font/woff2','pdf'=>'application/pdf'];
header('Content-Type: '.($mime[$ext]??'application/octet-stream'));readfile($file);
