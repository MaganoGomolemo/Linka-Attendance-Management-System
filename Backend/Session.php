<?php

    ini_set('session.cookie_samesite', 'Lax');
    ini_set('session.cookie_secure', '0'); // change to 1 on HTTPS
    ini_set('session.cookie_httponly', '1');

    session_start();

?>