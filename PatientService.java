package com.medical.service.service;

import com.medical.service.model.Patient;
import com.medical.service.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class PatientService {

    @Autowired
    private PatientRepository patientRepository;

    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }

    public Optional<Patient> getPatientById(Long id) {
        return patientRepository.findById(id);
    }

    public Patient createPatient(Patient patient) {
        if (patientRepository.existsByEmail(patient.getEmail())) {
            throw new RuntimeException("Un patient avec cet email existe déjà");
        }
        if (patient.getNumeroSecuriteSociale() != null &&
                patientRepository.existsByNumeroSecuriteSociale(patient.getNumeroSecuriteSociale())) {
            throw new RuntimeException("Ce numéro de sécurité sociale est déjà utilisé");
        }
        return patientRepository.save(patient);
    }

    public Patient updatePatient(Long id, Patient patientDetails) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient non trouvé avec l'id: " + id));

        patient.setNom(patientDetails.getNom());
        patient.setPrenom(patientDetails.getPrenom());
        patient.setEmail(patientDetails.getEmail());
        patient.setTelephone(patientDetails.getTelephone());
        patient.setDateNaissance(patientDetails.getDateNaissance());
        patient.setAdresse(patientDetails.getAdresse());

        return patientRepository.save(patient);
    }

    public void deletePatient(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Patient non trouvé avec l'id: " + id));
        patientRepository.delete(patient);
    }

    public List<Patient> searchPatients(String keyword) {
        return patientRepository.searchByNomOrPrenom(keyword);
    }
}