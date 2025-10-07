import requests
import json
login_data =  {"USERNAME": "arbitre.aosff@gmail.com", "PASSWORD": "XXXX"}
session = requests.session()
session.post("https://web.bestcoastpairings.com/login.php",data=login_data")
session.get("https://newprod-api.bestcoastpairings.com/V1/armylists/06nJZSUkKzf6")