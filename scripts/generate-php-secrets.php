<?php
// Password arrives through stdin, never command arguments or generated files.
$password=rtrim(stream_get_contents(STDIN),"\r\n");
if(mb_strlen($password)<14||strlen($password)>72){fwrite(STDERR,"Password must have at least 14 characters and at most 72 UTF-8 bytes for bcrypt\n");exit(1);}
echo json_encode(['APP_KEY'=>'base64:'.base64_encode(random_bytes(32)),'CMS_ADMIN_PASSWORD_HASH'=>password_hash($password,PASSWORD_BCRYPT)],JSON_THROW_ON_ERROR);
