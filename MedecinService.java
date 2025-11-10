package com.medical.service.service;

import com.medical.service.model.Medecin;
import com.medical.service.repository.MedecinRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class MedecinService {

    @Autowired
    private MedecinRepository medecinRepository;

    public List<Medecin> getAllMedecins() {
        return medecinRepository.findAll();
    }

    public Optional<Medecin> getMedecinById(Long id) {
        return medecinRepository.findById(id);
    }

    public Medecin createMedecin(Medecin medecin) {
        if (medecinRepository.existsByEmail(medecin.getEmail())) {
            throw new RuntimeException("Un médecin avec cet email existe déjà");
        }
        return medecinRepository.save(medecin);
    }

    public Medecin updateMedecin(Long id, Medecin medecinDetails) {
        Medecin medecin = medecinRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Médecin non trouvé avec l'id: " + id));

        medecin.setNom(medecinDetails.getNom());
        medecin.setPrenom(medecinDetails.getPrenom());
        medecin.setEmail(medecinDetails.getEmail());
        medecin.setTelephone(medecinDetails.getTelephone());
        medecin.setSpecialite(medecinDetails.getSpecialite());

        return medecinRepository.save(medecin);
    }

    public void deleteMedecin(Long id) {
        Medecin medecin = medecinRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Médecin non trouvé avec l'id: " + id));
        medecinRepository.delete(medecin);
    }

    public List<Medecin> getMedecinsBySpecialite(String specialite) {
        return medecinRepository.findBySpecialite(specialite);
    }
}