# KWB Comfort Online

Suivez votre chaudière biomasse KWB (régulation Comfort 3 / Easyfire) dans Gladys.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **KWB Comfort Online** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

L'intégration lit la chaudière **en local**, en Modbus TCP, sur votre réseau domestique : aucun compte cloud KWB n'est nécessaire. Sur la régulation, activez l'interface Modbus TCP, puis renseignez :

- **Adresse IP de la chaudière** (obligatoire) et **Port Modbus TCP** (502 par défaut) ;
- **Identifiant Modbus** (1 par défaut) ;
- **Intervalle de rafraîchissement** : de 60 à 3600 secondes (300 par défaut).

Le bouton **Tester la connexion** vérifie l'adresse.

## Appareils

Un appareil **Chaudière KWB** en lecture seule est créé : installation en marche, température chaudière, température des fumées, température de flamme, température ambiante (circuit de chauffage 1), température d'eau chaude et puissance (%). Ouvrez l'onglet Découverte et ajoutez-le.

## Scènes et tableaux de bord

- Déclencheur **Chaudière allumée ou éteinte** : se déclenche au démarrage ou à l'arrêt de l'installation (filtre sur le nouvel état ; variable `state`).
- Déclencheur **Chaudière injoignable** : se déclenche quand la chaudière ne répond plus (variable `host`).
- Action **Lire la chaudière maintenant** : lit la chaudière immédiatement ; sorties `running` et `boiler_temperature`.
- Widget **Chaudière KWB** : températures chaudière et eau chaude, puissance, état de l'installation et bouton de rafraîchissement.

## Limites

Une chaudière par intégration. Les adresses de registres suivent celles documentées pour l'Easyfire par la communauté Home Assistant ; les températures sont lues en dixièmes de degré. Les consignes et modes de chauffage ne sont pas encore modifiables. Le portail cloud KWB Comfort Online n'a pas d'API publique : il n'est pas utilisé.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-kwb-comfort-online/issues).
