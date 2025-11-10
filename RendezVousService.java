package com.medical.service.service;

import com.medical.service.model.RendezVous;
import com.medical.service.model.StatutRDV;
import com.medical.service.repository.RendezVousRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class RendezVousService {

    @Autowired
    private RendezVousRepository rendezVousRepository;

    public List<RendezVous> getAllRendezVous() {
        return rendezVousRepository.findAll();
    }

    public Optional<RendezVous> getRendezVousById(Long id) {
        return rendezVousRepository.findById(id);
    }

    public RendezVous createRendezVous(RendezVous rendezVous) {
        // Vérifier la disponibilité du créneau
        List<RendezVous> conflicts = rendezVousRepository.findByMedecinAndDateRange(
                rendezVous.getMedecin().getId(),
                rendezVous.getDateHeure().minusMinutes(29),
                rendezVous.getDateHeure().plusMinutes(29)
        );

        if (!conflicts.isEmpty()) {
            throw new RuntimeException("Créneau indisponible pour ce médecin");
        }

        return rendezVousRepository.save(rendezVous);
    }

    public RendezVous updateRendezVous(Long id, RendezVous rendezVousDetails) {
        RendezVous rendezVous = rendezVousRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rendez-vous non trouvé avec l'id: " + id));

        rendezVous.setDateHeure(rendezVousDetails.getDateHeure());
        rendezVous.setMotif(rendezVousDetails.getMotif());
        rendezVous.setStatut(rendezVousDetails.getStatut());

        return rendezVousRepository.save(rendezVous);
    }

    public void deleteRendezVous(Long id) {
        RendezVous rendezVous = rendezVousRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rendez-vous non trouvé avec l'id: " + id));
        rendezVousRepository.delete(rendezVous);
    }

    public List<RendezVous> getRendezVousByPatient(Long patientId) {
        return rendezVousRepository.findByPatientId(patientId);
    }

    public List<RendezVous> getRendezVousByMedecin(Long medecinId) {
        return rendezVousRepository.findByMedecinId(medecinId);
    }

    public RendezVous confirmerRendezVous(Long id) {
        RendezVous rendezVous = rendezVousRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rendez-vous non trouvé avec l'id: " + id));
        rendezVous.setStatut(StatutRDV.CONFIRME);
        return rendezVousRepository.save(rendezVous);
    }

    public RendezVous annulerRendezVous(Long id) {
        RendezVous rendezVous = rendezVousRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rendez-vous non trouvé avec l'id: " + id));
        rendezVous.setStatut(StatutRDV.ANNULE);
        return rendezVousRepository.save(rendezVous);
    }
}